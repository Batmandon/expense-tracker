# Expense Tracker

A clean, responsive personal finance web app to track your income and expenses, view summaries, and analyze spending trends over time.

**Live Demo:** [expense-tracker-one-snowy-25.vercel.app](https://expense-tracker-one-snowy-25.vercel.app/)

---

## Screenshots

### Dashboard (Light & Dark Mode)

| Light Mode | Dark Mode |
| --- | --- |
| ![Dashboard Light Mode](screenshots/dashboard-light.png) | ![Dashboard Dark Mode](screenshots/dashboard-dark.png) |

### Transactions

![Transactions Page](screenshots/transactions.png)

### Analytics

![Analytics Page](screenshots/analytics.png)

---

## Features

- **Dashboard Overview:** Quickly check Total Income, Total Expenses, Current Balance, and your 5 most recent transactions.
- **Add, Edit & Delete Transactions:** Mark each entry as `Income` or `Expense` with a title, amount, and date so earnings and spending never get mixed up.
- **Validation & Safety:** Includes empty-field form validation and a confirmation modal before deleting any transaction.
- **Analytics & Charts:** Filter data by **Week**, **Month**, **Year**, or **All Time** with synced dropdowns that show only periods with recorded transactions.
- **Smart Insights:** Automatically calculates Net Savings, Savings Rate, Biggest Expense, Biggest Income, and Average Spend (daily for Week/Month, monthly for Year/All Time).
- **Light / Dark Theme:** Switch themes anytime; your preference is saved automatically.
- **Responsive Design:** Desktop sidebar navigation with a collapsible menu bar on mobile devices.

---

## Tech Stack

- **Frontend:** React 19, Vite, JavaScript
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Lucide React
- **Routing:** React Router DOM
- **Charts:** Recharts
- **State & Storage:** React Context API, Browser `localStorage`
- **Deployment:** Vercel

---

## Key Concepts Used

- **Derived State:** Totals, balance, savings rate, biggest transactions, and chart data are calculated directly from the transaction list to avoid duplicate or out-of-sync state.
- **Context API:** Shares transaction data and actions across pages without prop drilling.
- **`localStorage` Persistence:** Saves transactions and theme preference locally in the browser while the app is in its frontend development phase.
- **Recharts & shadcn/ui:** Recharts powers the interactive Income vs Expenses bar chart, and shadcn/ui provides reusable, theme-aware components.
- **`useMemo` & Linked Filters:** Filters only recalculate when dependencies change, and switching the selected Year automatically resets Month/Week options to match.

---

## Run Locally

```bash
# Clone the repository
git clone https://github.com/Batmandon/expense-tracker.git

# Move into the project folder
cd expense-tracker

# Install dependencies
npm install

# Start the development server
npm run dev
```

---

## Roadmap

- Add transaction categories, search, and filters on the Transactions page
- Add category-wise breakdown charts (Pie / Donut) on the Analytics page
- Replace `localStorage` with a **FastAPI** backend and **PostgreSQL** database
