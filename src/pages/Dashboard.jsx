
import { useContext } from "react"
import { Link } from "react-router-dom"
import { TransactionContext } from "../TransactionContext.jsx"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

function SummaryCard({ title, amount, description }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
            </CardHeader>

            <CardContent>
                <div className="text-2xl font-bold">
                    {amount}
                </div>
                <p className="text-xs text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    )
}

function Dashboard() {
    const { transactions, income, expenses } = useContext(TransactionContext)

    const balance = income - expenses
    const recentTransactions = [...transactions].reverse().slice(0, 5)

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Dashboard
                </h1>
                <p className="text-muted-foreground">
                    Here's an overview of your finances.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <SummaryCard
                    title="Total Income"
                    amount={`₹${income.toFixed(2)}`}
                    description="Your total earnings"
                />

                <SummaryCard
                    title="Total Expenses"
                    amount={`₹${expenses.toFixed(2)}`}
                    description="Your total spending"
                />

                <SummaryCard
                    title="Balance"
                    amount={`₹${balance.toFixed(2)}`}
                    description="Income minus expenses"
                />
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Transactions</CardTitle>
                    <Link
                        to="/transactions"
                        className="text-sm text-muted-foreground hover:text-foreground"
                    >
                        View all
                    </Link>
                </CardHeader>

                <CardContent>
                    {recentTransactions.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No transactions yet.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {recentTransactions.map((transaction) => (
                                <li
                                    key={transaction.id}
                                    className="flex items-center justify-between py-3"
                                >
                                    <div>
                                        <p className="font-medium">{transaction.title}</p>
                                        <p className="text-xs capitalize text-muted-foreground">
                                            {transaction.type} · {transaction.category}
                                        </p>
                                    </div>
                                    <span
                                        className={`font-semibold ${
                                            transaction.type === "income"
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }`}
                                    >
                                        {transaction.type === "income" ? "+" : "-"}₹
                                        {transaction.amount.toFixed(2)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

export default Dashboard
