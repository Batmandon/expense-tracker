import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Dashboard from "./pages/Dashboard.jsx"
import Transactions from "./pages/Transactions.jsx"
import Analytics from "./pages/Analytics.jsx"
import Sidebar from "./components/Sidebar.jsx"

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-background md:flex-row">

        <Sidebar />

        <main className="min-w-0 flex-1">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  )
}

export default App
