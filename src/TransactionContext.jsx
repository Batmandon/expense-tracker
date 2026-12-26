import { createContext, useState, useEffect } from "react"

export const TransactionContext = createContext()

function getTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function TransactionProvider({ children }) {
  const [editingId, setEditingId] = useState(null)
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("transactions")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions))
  }, [transactions])

  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [type, setType] = useState("expense")
  const [date, setDate] = useState(() => getTodayDate())
  const [formError, setFormError] = useState("")

  const income = transactions
    .filter(transaction => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0)

  const expenses = transactions
    .filter(transaction => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0)

  function resetForm() {
    setEditingId(null)
    setTitle("")
    setAmount("")
    setType("expense")
    setDate(getTodayDate())
    setFormError("")
  }

  function addTransaction(e) {
    e.preventDefault()
    const hasTitle = Boolean(title.trim())
    const hasValidAmount = amount !== "" && Number(amount) > 0

    if (!hasTitle && !hasValidAmount) {
      setFormError("Please enter a title and an amount greater than 0.")
      return
    }
    if (!hasTitle) {
      setFormError("Please enter a transaction title.")
      return
    }
    if (!hasValidAmount) {
      setFormError("Please enter an amount greater than 0.")
      return
    }
    if (!date) {
      setFormError("Please select a date.")
      return
    }

    setFormError("")

    if (editingId !== null) {
      setTransactions(prev => prev.map(transaction =>
        transaction.id === editingId
          ? { ...transaction, title: title.trim(), amount: Number(amount), type, date }
          : transaction
      ))
    } else {
      const newTransaction = {
        id: Date.now(),
        title: title.trim(),
        amount: Number(amount),
        type,
        date
      }
      setTransactions(prev => [...prev, newTransaction])
    }

    resetForm()
  }

  function startEdit(transaction) {
    setEditingId(transaction.id)
    setTitle(transaction.title)
    setAmount(transaction.amount.toString())
    setType(transaction.type)
    setDate(transaction.date)
    setFormError("")
  }

  function deleteTransaction(id) {
    setTransactions(prev => prev.filter(transaction => transaction.id !== id))
    if (editingId === id) {
      resetForm()
    }
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        editingId,
        title,
        setTitle,
        amount,
        setAmount,
        type,
        setType,
        date,
        setDate,
        formError,
        setFormError,
        income,
        expenses,
        addTransaction,
        startEdit,
        resetForm,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  )
}