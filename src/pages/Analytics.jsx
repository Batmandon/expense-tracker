import { useContext, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChevronDown, Tag, TrendingDown, TrendingUp, Wallet } from "lucide-react"
import { TransactionContext } from "../TransactionContext.jsx"
import {
  buildCategoryData,
  buildChartData,
  formatMonthLabel,
  formatWeekLabel,
  getDaysInMonth,
  getWeekStart,
} from "@/lib/analyticsUtils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const TABS = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
  { id: "all", label: "All Time" },
]

const selectClassName =
  "h-9 cursor-pointer appearance-none rounded-lg border border-input bg-background pl-3 pr-9 text-sm font-medium text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function formatCurrency(value) {
  return `₹${value.toFixed(2)}`
}

function InsightCard({ title, value, description, valueClassName = "" }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${valueClassName}`}>{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((entry) => (
        <p
          key={entry.dataKey}
          className="flex items-center justify-between gap-4 text-xs"
        >
          <span className="flex items-center gap-1.5 capitalize text-muted-foreground">
            <span
              className="inline-block size-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold">{formatCurrency(entry.value)}</span>
        </p>
      ))}
    </div>
  )
}

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null

  const categoryEntry = payload[0].payload

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      <p className="mb-1 flex items-center gap-1.5 font-medium">
        <span
          className="inline-block size-2.5 rounded-full"
          style={{ backgroundColor: categoryEntry.color }}
        />
        {categoryEntry.name}
      </p>
      <p className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">
          {formatCurrency(categoryEntry.value)}
        </span>{" "}
        ({categoryEntry.percentage.toFixed(1)}%)
      </p>
    </div>
  )
}

function Analytics() {
  const { transactions } = useContext(TransactionContext)

  // Only keep transactions that have a date field
  const datedTransactions = useMemo(
    () => transactions.filter((transaction) => Boolean(transaction.date)),
    [transactions]
  )

  const [activeTab, setActiveTab] = useState("month")
  const [selectedYear, setSelectedYear] = useState("")
  const [selectedMonth, setSelectedMonth] = useState("")
  const [selectedWeek, setSelectedWeek] = useState("")
  const [categoryView, setCategoryView] = useState("expense")

  // Available years sorted newest first
  const availableYears = useMemo(() => {
    const years = new Set(
      datedTransactions.map((transaction) => transaction.date.slice(0, 4))
    )
    return Array.from(years).sort((firstYear, secondYear) =>
      secondYear.localeCompare(firstYear)
    )
  }, [datedTransactions])

  // Effective year stays synced with availableYears (no stale value)
  const activeYear = availableYears.includes(selectedYear)
    ? selectedYear
    : availableYears[0] || ""

  // Available months within activeYear (newest first)
  const availableMonths = useMemo(() => {
    if (!activeYear) return []
    const months = new Set(
      datedTransactions
        .filter((transaction) => transaction.date.startsWith(activeYear))
        .map((transaction) => transaction.date.slice(0, 7))
    )
    return Array.from(months).sort((firstMonth, secondMonth) =>
      secondMonth.localeCompare(firstMonth)
    )
  }, [datedTransactions, activeYear])

  const activeMonth = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : availableMonths[0] || ""

  // Available weeks within activeYear (newest first)
  const availableWeeks = useMemo(() => {
    if (!activeYear) return []
    const weeks = new Set(
      datedTransactions
        .filter((transaction) => transaction.date.startsWith(activeYear))
        .map((transaction) => getWeekStart(transaction.date))
    )
    return Array.from(weeks).sort((firstWeek, secondWeek) =>
      secondWeek.localeCompare(firstWeek)
    )
  }, [datedTransactions, activeYear])

  const activeWeek = availableWeeks.includes(selectedWeek)
    ? selectedWeek
    : availableWeeks[0] || ""

  // Handler resets month/week when user switches year
  const handleYearChange = (year) => {
    setSelectedYear(year)
    setSelectedMonth("")
    setSelectedWeek("")
  }

  // Derived filtered transactions based on active tab & synced dropdowns
  const filteredTransactions = useMemo(() => {
    if (activeTab === "all") return datedTransactions
    if (activeTab === "year") {
      return datedTransactions.filter((transaction) =>
        transaction.date.startsWith(activeYear)
      )
    }
    if (activeTab === "month") {
      return datedTransactions.filter((transaction) =>
        transaction.date.startsWith(activeMonth)
      )
    }
    if (activeTab === "week") {
      return datedTransactions.filter(
        (transaction) => getWeekStart(transaction.date) === activeWeek
      )
    }
    return datedTransactions
  }, [datedTransactions, activeTab, activeYear, activeMonth, activeWeek])

  // Derived totals & savings rate (NaN-safe)
  const totalIncome = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  const totalExpenses = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  const netSavings = totalIncome - totalExpenses
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0

  // Derived highlights
  const biggestExpense = useMemo(() => {
    const expenses = filteredTransactions.filter(
      (transaction) => transaction.type === "expense"
    )
    if (expenses.length === 0) return null
    return expenses.reduce((largestExpense, expense) =>
      expense.amount > largestExpense.amount ? expense : largestExpense
    )
  }, [filteredTransactions])

  const biggestIncome = useMemo(() => {
    const incomes = filteredTransactions.filter(
      (transaction) => transaction.type === "income"
    )
    if (incomes.length === 0) return null
    return incomes.reduce((largestIncome, income) =>
      income.amount > largestIncome.amount ? income : largestIncome
    )
  }, [filteredTransactions])

  const avgSpend = useMemo(() => {
    if (totalExpenses === 0) {
      return { value: 0, label: activeTab === "week" || activeTab === "month" ? "Per day" : "Per month" }
    }
    if (activeTab === "week") {
      return { value: totalExpenses / 7, label: "Per day (7 days)" }
    }
    if (activeTab === "month" && activeMonth) {
      const days = getDaysInMonth(activeMonth)
      return { value: totalExpenses / days, label: `Per day (${days} days)` }
    }
    if (activeTab === "year") {
      return { value: totalExpenses / 12, label: "Per month (12 months)" }
    }
    const activeMonths =
      new Set(
        filteredTransactions.map((transaction) => transaction.date.slice(0, 7))
      ).size || 1
    return {
      value: totalExpenses / activeMonths,
      label: `Per month (${activeMonths} active ${activeMonths === 1 ? "month" : "months"})`,
    }
  }, [totalExpenses, activeTab, activeMonth, filteredTransactions])

  // Derived chart data
  const chartData = useMemo(
    () =>
      buildChartData(
        filteredTransactions,
        activeTab,
        activeYear,
        activeMonth,
        activeWeek
      ),
    [filteredTransactions, activeTab, activeYear, activeMonth, activeWeek]
  )

  // Derived category breakdown for Pie/Donut chart & Top Category card
  const categoryData = useMemo(
    () => buildCategoryData(filteredTransactions, categoryView),
    [filteredTransactions, categoryView]
  )

  const topCategory = categoryData[0] || null

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Track your income, expenses, and savings trends over time.
        </p>
      </div>

      {/* Filter Tabs + Linked Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border bg-muted/50 p-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {activeTab !== "all" && availableYears.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Year Dropdown (always shown for Week/Month/Year) */}
            <div className="relative">
              <select
                value={activeYear}
                onChange={(event) => handleYearChange(event.target.value)}
                aria-label="Select year"
                className={selectClassName}
              >
                {availableYears.map((year) => (
                  <option
                    key={year}
                    value={year}
                    className="bg-background text-foreground"
                  >
                    {year}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
              />
            </div>

            {/* Month Dropdown (filtered to selected year) */}
            {activeTab === "month" && availableMonths.length > 0 && (
              <div className="relative">
                <select
                  value={activeMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  aria-label="Select month"
                  className={selectClassName}
                >
                  {availableMonths.map((month) => (
                    <option
                      key={month}
                      value={month}
                      className="bg-background text-foreground"
                    >
                      {formatMonthLabel(month)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            )}

            {/* Week Dropdown (filtered to selected year) */}
            {activeTab === "week" && availableWeeks.length > 0 && (
              <div className="relative">
                <select
                  value={activeWeek}
                  onChange={(event) => setSelectedWeek(event.target.value)}
                  aria-label="Select week"
                  className={selectClassName}
                >
                  {availableWeeks.map((week) => (
                    <option
                      key={week}
                      value={week}
                      className="bg-background text-foreground"
                    >
                      {formatWeekLabel(week)}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4 Insight Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InsightCard
          title="Total Income"
          value={`+${formatCurrency(totalIncome)}`}
          description="Earned in selected period"
          valueClassName="text-green-600 dark:text-green-400"
        />
        <InsightCard
          title="Total Expenses"
          value={`-${formatCurrency(totalExpenses)}`}
          description="Spent in selected period"
          valueClassName="text-red-600 dark:text-red-400"
        />
        <InsightCard
          title="Net Savings"
          value={`${netSavings >= 0 ? "+" : "-"}${formatCurrency(Math.abs(netSavings))}`}
          description="Income minus expenses"
          valueClassName={
            netSavings >= 0
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }
        />
        <InsightCard
          title="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          description={
            totalIncome > 0
              ? "Percentage of income saved"
              : "Add income to calculate"
          }
          valueClassName={
            savingsRate >= 0
              ? "text-foreground"
              : "text-red-600 dark:text-red-400"
          }
        />
      </div>

      {/* Income vs Expense BarChart */}
      <Card>
        <CardHeader>
          <CardTitle>Income vs Expenses</CardTitle>
          <CardDescription>
            Compare how much came in versus how much went out.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="flex h-65 items-center justify-center text-sm text-muted-foreground">
              No transactions found for this period. Add one on the Transactions page.
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    className="opacity-15"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "currentColor" }}
                    tickLine={false}
                    axisLine={false}
                    className="text-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "currentColor" }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(amount) => `₹${amount}`}
                    className="text-muted-foreground"
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "currentColor", opacity: 0.06 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#16a34a"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#dc2626"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Breakdown Donut/Pie Chart */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>
              See where your money {categoryView === "expense" ? "went" : "came from"} in the selected period.
            </CardDescription>
          </div>

          <div className="inline-flex w-fit rounded-lg border bg-muted/50 p-1">
            {[
              { id: "expense", label: "Expenses" },
              { id: "income", label: "Income" },
            ].map((option) => {
              const isSelected = categoryView === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCategoryView(option.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors sm:text-sm ${
                    isSelected
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </CardHeader>

        <CardContent>
          {categoryData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
              No {categoryView === "expense" ? "expenses" : "income"} found for this period.
            </div>
          ) : (
            <div className="grid items-center gap-6 lg:grid-cols-2">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={104}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CategoryTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {categoryData.map((entry) => (
                  <div key={entry.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2 font-medium">
                        <span
                          className="inline-block size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="truncate">{entry.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                        <span className="font-semibold text-foreground">
                          {formatCurrency(entry.value)}
                        </span>{" "}
                        · {entry.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${entry.percentage}%`,
                          backgroundColor: entry.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4 Derived Highlight Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Biggest Expense
            </CardTitle>
            <TrendingDown size={16} className="text-red-500" />
          </CardHeader>
          <CardContent>
            {biggestExpense ? (
              <>
                <div className="text-xl font-bold text-red-600 dark:text-red-400">
                  -{formatCurrency(biggestExpense.amount)}
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {biggestExpense.title} · {biggestExpense.category} · {biggestExpense.date}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No expenses yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Biggest Income
            </CardTitle>
            <TrendingUp size={16} className="text-green-500" />
          </CardHeader>
          <CardContent>
            {biggestIncome ? (
              <>
                <div className="text-xl font-bold text-green-600 dark:text-green-400">
                  +{formatCurrency(biggestIncome.amount)}
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {biggestIncome.title} · {biggestIncome.category} · {biggestIncome.date}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No income yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Top {categoryView === "expense" ? "Expense" : "Income"} Category
            </CardTitle>
            <Tag size={16} className="text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {topCategory ? (
              <>
                <div className="truncate text-xl font-bold">
                  {topCategory.name}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatCurrency(topCategory.value)} · {topCategory.percentage.toFixed(1)}% of total
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Spend
            </CardTitle>
            <Wallet size={16} className="text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {formatCurrency(avgSpend.value)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {avgSpend.label}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Analytics
