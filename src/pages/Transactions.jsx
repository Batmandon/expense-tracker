import { useContext } from "react"
import { TransactionContext } from "../TransactionContext.jsx"

function TransactionForm() {
  const {
    editingId,
    title,
    setTitle,
    amount,
    setAmount,
    type,
    setType,
    addTransaction,
  } = useContext(TransactionContext)

  return (
    <form onSubmit={addTransaction}>
      <input
        type="text"
        placeholder="Enter title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        type="number"
        placeholder="Enter amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <button type="submit">
        {editingId !== null ? "Update Transaction" : "Add Transaction"}
      </button>
    </form>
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

  return (
    <ul>
      {transactions.length === 0 ? (
        <li>No transactions yet</li>
      ) : (
        transactions.map((transaction) => (
          <li key={transaction.id}>
            {transaction.title} - ₹{transaction.amount.toFixed(2)} - {transaction.type}

            <button onClick={() =>
              editingId === transaction.id
                ? resetForm()
                : startEdit(transaction)
            }>
              {editingId === transaction.id ? "Cancel" : "Edit"}
            </button>

            <button onClick={() => deleteTransaction(transaction.id)}>
              Delete
            </button>
          </li>
        ))
      )}
    </ul>
  )
}

function Transactions() {
  return (
    <div>
      <h1>Transactions</h1>
      <TransactionForm />
      <TransactionList />
    </div>
  )
}

export default Transactions