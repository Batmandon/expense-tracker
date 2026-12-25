import { createContext, useState, useEffect } from "react"

export const TransactionContext = createContext()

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
  }

  function addTransaction(e) {
    e.preventDefault()
    if (!title.trim() || Number(amount) <= 0) return

    if (editingId !== null) {
      setTransactions(prev => prev.map(transaction =>
        transaction.id === editingId
          ? { ...transaction, title: title.trim(), amount: Number(amount), type }
          : transaction
      ))
    } else {
      const newTransaction = {
        id: Date.now(),
        title: title.trim(),
        amount: Number(amount),
        type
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