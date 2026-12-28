const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function toDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// Returns Monday's YYYY-MM-DD for the week containing dateStr
export function getWeekStart(dateStr) {
  const d = parseLocalDate(dateStr)
  const day = d.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return toDateString(d)
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number)
  return `${MONTH_NAMES[month - 1]} ${year}`
}

export function formatWeekLabel(weekStartStr) {
  const start = parseLocalDate(weekStartStr)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return `${start.getDate()} ${MONTH_NAMES[start.getMonth()]} – ${end.getDate()} ${MONTH_NAMES[end.getMonth()]}`
}

export function getDaysInMonth(monthKey) {
  const [year, month] = monthKey.split("-").map(Number)
  return new Date(year, month, 0).getDate()
}

export const CATEGORY_COLORS = [
  "#6366f1",
  "#f97316",
  "#10b981",
  "#ec4899",
  "#06b6d4",
  "#eab308",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
  "#84cc16",
]

export function buildCategoryData(filteredTransactions, transactionType) {
  const matchingTransactions = filteredTransactions.filter(
    (transaction) => transaction.type === transactionType
  )

  const totalsByCategory = new Map()

  for (const transaction of matchingTransactions) {
    const displayCategory = transaction.category.trim()
    const normalizedKey = displayCategory.toLowerCase()

    if (!totalsByCategory.has(normalizedKey)) {
      totalsByCategory.set(normalizedKey, {
        name: displayCategory,
        value: 0,
      })
    }

    totalsByCategory.get(normalizedKey).value += transaction.amount
  }

  const categoryEntries = Array.from(totalsByCategory.values()).sort(
    (firstCategory, secondCategory) =>
      secondCategory.value - firstCategory.value
  )

  const totalAmount = categoryEntries.reduce(
    (runningTotal, entry) => runningTotal + entry.value,
    0
  )

  return categoryEntries.map((entry, index) => ({
    ...entry,
    percentage: totalAmount > 0 ? (entry.value / totalAmount) * 100 : 0,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }))
}

export function buildChartData(
  filteredTransactions,
  activeTab,
  selectedYear,
  selectedMonth,
  selectedWeek
) {
  if (activeTab === "week" && selectedWeek) {
    const start = parseLocalDate(selectedWeek)
    const buckets = DAY_NAMES.map((label, idx) => {
      const d = new Date(start)
      d.setDate(start.getDate() + idx)
      return { key: toDateString(d), label, income: 0, expenses: 0 }
    })

    const map = Object.fromEntries(buckets.map((b) => [b.key, b]))
    for (const t of filteredTransactions) {
      if (map[t.date]) {
        if (t.type === "income") map[t.date].income += t.amount
        else map[t.date].expenses += t.amount
      }
    }
    return buckets
  }

  if (activeTab === "month" && selectedMonth) {
    const totalDays = getDaysInMonth(selectedMonth)
    const buckets = Array.from({ length: totalDays }, (_, idx) => {
      const day = String(idx + 1).padStart(2, "0")
      return { key: `${selectedMonth}-${day}`, label: String(idx + 1), income: 0, expenses: 0 }
    })

    const map = Object.fromEntries(buckets.map((b) => [b.key, b]))
    for (const t of filteredTransactions) {
      if (map[t.date]) {
        if (t.type === "income") map[t.date].income += t.amount
        else map[t.date].expenses += t.amount
      }
    }
    return buckets
  }

  if (activeTab === "year" && selectedYear) {
    const buckets = MONTH_NAMES.map((label, idx) => {
      const month = String(idx + 1).padStart(2, "0")
      return { key: `${selectedYear}-${month}`, label, income: 0, expenses: 0 }
    })

    const map = Object.fromEntries(buckets.map((b) => [b.key, b]))
    for (const t of filteredTransactions) {
      const monthKey = t.date.slice(0, 7)
      if (map[monthKey]) {
        if (t.type === "income") map[monthKey].income += t.amount
        else map[monthKey].expenses += t.amount
      }
    }
    return buckets
  }

  // All Time: group by year
  const byYear = {}
  for (const t of filteredTransactions) {
    const year = t.date.slice(0, 4)
    if (!byYear[year]) {
      byYear[year] = { key: year, label: year, income: 0, expenses: 0 }
    }
    if (t.type === "income") byYear[year].income += t.amount
    else byYear[year].expenses += t.amount
  }

  return Object.values(byYear).sort((a, b) => a.key.localeCompare(b.key))
}
