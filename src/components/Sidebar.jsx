
import { useEffect, useState } from "react"
import { NavLink } from "react-router-dom"
import {
    LayoutDashboard,
    ReceiptText,
    ChartNoAxesCombined,
    Menu,
    Moon,
    Sun,
} from "lucide-react"

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"

const navItems = [
    {
        title: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        title: "Transactions",
        path: "/transactions",
        icon: ReceiptText,
    },
    {
        title: "Analytics",
        path: "/analytics",
        icon: ChartNoAxesCombined,
    },
]

function NavigationLinks({ onNavigate }) {
    return (
        <nav className="space-y-2">
            {navItems.map((item) => {
                const Icon = item.icon

                return (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`
                        }
                    >
                        <Icon size={18} />
                        {item.title}
                    </NavLink>
                )
            })}
        </nav>
    )
}

function Sidebar() {
    const [open, setOpen] = useState(false)
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("theme") === "dark" ? "dark" : "light"
    })

    useEffect(() => {
        const isDark = theme === "dark"
        document.documentElement.classList.toggle("dark", isDark)
        localStorage.setItem("theme", theme)
    }, [theme])

    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"))
    }

    const ThemeButton = (
        <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
    )

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 flex-col border-r bg-background p-5 md:flex">
                <h2 className="mb-8 text-xl font-bold">
                    Expense Tracker
                </h2>

                <NavigationLinks />

                <div className="mt-auto border-t pt-4">
                    {ThemeButton}
                </div>
            </aside>

            {/* Mobile Sidebar */}
            <div className="flex w-full items-center justify-between border-b p-2 md:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger className="rounded-md p-2 hover:bg-muted">
                        <Menu size={22} />
                    </SheetTrigger>

                    <SheetContent side="left" className="flex w-64 flex-col">
                        <SheetHeader>
                            <SheetTitle>Expense Tracker</SheetTitle>
                        </SheetHeader>

                        <NavigationLinks
                            onNavigate={() => setOpen(false)}
                        />

                        <div className="mt-auto border-t pt-4">
                            {ThemeButton}
                        </div>
                    </SheetContent>
                </Sheet>

                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    className="rounded-md p-2 hover:bg-muted"
                >
                    {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                </button>
            </div>
        </>
    )
}

export default Sidebar
