import { useContext, useState } from "react"
import { AlertCircle, ChevronDown, Minus, Pencil, Plus, Trash2, X } from "lucide-react"
import { TransactionContext } from "../TransactionContext.jsx"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CATEGORY_SUGGESTIONS = {
  expense: [
    "Food",
    "Groceries",
    "Rent",
    "Bills",
    "Shopping",
    "Travel",
    "Health",
    "Entertainment",
    "Other",
  ],
  income: [
    "Salary",
    "Business",
    "Freelance",
    "Investment",
    "Gift",
    "Other",
  ],
}

const inputClassName =
  "h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function TransactionForm() {
  const {
    editingId,
    title,
    setTitle,
    amount,
    setAmount,
    category,
    setCategory,
    type,
    setType,
    date,
    setDate,
    formError,
    setFormError,
    addTransaction,
    resetForm,
  } = useContext(TransactionContext)

  const isEditing = editingId !== null
  const categoryOptions = CATEGORY_SUGGESTIONS[type]

  const adjustAmount = (delta) => {
    const current = Number(amount) || 0
    const next = Math.max(0, current + delta)
    setAmount(String(next))
    if (formError) setFormError("")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Transaction" : "Add Transaction"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Update the details below and save your changes."
            : "Record a new income or expense entry."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={addTransaction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="tx-title" className="text-sm font-medium">
                Title
              </label>
              <input
                id="tx-title"
                type="text"
                placeholder="e.g. Groceries, Salary, Rent"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (formError) setFormError("")
                }}
                className={inputClassName}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tx-date" className="text-sm font-medium">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  if (formError) setFormError("")
                }}
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="tx-amount" className="text-sm font-medium">
                Amount (₹)
              </label>
              <div className="flex h-10 w-full items-center overflow-hidden rounded-lg border border-input bg-background transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                <button
                  type="button"
                  onClick={() => adjustAmount(-1)}
                  aria-label="Decrease amount"
                  className="flex h-full w-10 shrink-0 items-center justify-center border-r border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Minus size={15} />
                </button>
                <input
                  id="tx-amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value)
                    if (formError) setFormError("")
                  }}
                  className="h-full w-full bg-transparent px-3 text-center text-sm text-foreground placeholder:text-muted-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => adjustAmount(1)}
                  aria-label="Increase amount"
                  className="flex h-full w-10 shrink-0 items-center justify-center border-l border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tx-type" className="text-sm font-medium">
                Type
              </label>
              <div className="relative">
                <select
                  id="tx-type"
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                  className={`${inputClassName} cursor-pointer appearance-none pr-10`}
                >
                  <option value="expense" className="bg-background text-foreground">
                    Expense
                  </option>
                  <option value="income" className="bg-background text-foreground">
                    Income
                  </option>
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tx-category" className="text-sm font-medium">
              Category
            </label>
            <input
              id="tx-category"
              type="text"
              list="tx-category-options"
              placeholder={
                type === "income"
                  ? "Pick or type a category (e.g. Salary, Freelance)"
                  : "Pick or type a category (e.g. Food, Rent, Gym)"
              }
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                if (formError) setFormError("")
              }}
              className={inputClassName}
            />
            <datalist id="tx-category-options">
              {categoryOptions.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="submit" size="lg" className="flex-1">
              {!isEditing && <Plus />}
              {isEditing ? "Update Transaction" : "Add Transaction"}
            </Button>

            {isEditing && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={resetForm}
              >
                <X />
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function TransactionList() {
  const {
    transactions,
    editingId,
    startEdit,
    resetForm,
    deleteTransaction,
  } = useContext(TransactionContext)

  const orderedTransactions = [...transactions].reverse()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteTransaction(deleteTarget.id)
      setDeleteTarget(null)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">All Transactions</h2>
        <span className="text-sm text-muted-foreground">
          {transactions.length} {transactions.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {orderedTransactions.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No transactions yet. Add your first income or expense above.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orderedTransactions.map((transaction) => {
            const isIncome = transaction.type === "income"
            const isBeingEdited = editingId === transaction.id

            return (
              <Card
                key={transaction.id}
                size="sm"
                className={isBeingEdited ? "ring-2 ring-ring" : ""}
              >
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium">{transaction.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                          isIncome
                            ? "bg-green-500/10 text-green-600 dark:text-green-400"
                            : "bg-red-500/10 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {transaction.type}
                      </span>
                      <span className="rounded-full border bg-muted/60 px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {transaction.category}
                      </span>
                    </div>
                    {transaction.date && (
                      <p className="text-xs text-muted-foreground">
                        {transaction.date}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`text-sm font-semibold sm:text-base ${
                        isIncome
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {isIncome ? "+" : "-"}₹{transaction.amount.toFixed(2)}
                    </span>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant={isBeingEdited ? "secondary" : "ghost"}
                        size="icon-sm"
                        title={isBeingEdited ? "Cancel edit" : "Edit transaction"}
                        aria-label={isBeingEdited ? "Cancel edit" : "Edit transaction"}
                        onClick={() =>
                          isBeingEdited ? resetForm() : startEdit(transaction)
                        }
                      >
                        {isBeingEdited ? <X /> : <Pencil />}
                      </Button>

                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        title="Delete transaction"
                        aria-label="Delete transaction"
                        onClick={() => setDeleteTarget(transaction)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setDeleteTarget(null)}
        >
          <Card
            className="w-full max-w-sm shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <CardTitle>Delete Transaction?</CardTitle>
              <CardDescription>
                Are you sure you want to delete{" "}
                <span className="font-medium text-foreground">
                  {deleteTarget.title}
                </span>{" "}
                (₹{deleteTarget.amount.toFixed(2)})? This action cannot be undone.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
              >
                <Trash2 />
                Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

function Transactions() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Transactions
        </h1>
        <p className="text-muted-foreground">
          Add, edit, and manage all your income and expenses.
        </p>
      </div>

      <TransactionForm />
      <TransactionList />
    </div>
  )
}

export default Transactions
