
import { useState } from "react"
import { NavLink } from "react-router-dom"
import {
    LayoutDashboard,
    ReceiptText,
    ChartNoAxesCombined,
    Menu,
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

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 border-r bg-background p-5 md:block">
                <h2 className="mb-8 text-xl font-bold">
                    Expense Tracker
                </h2>

                <NavigationLinks />
            </aside>

            {/* Mobile Sidebar */}
            <div className="border-b p-2 md:hidden">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger className="rounded-md p-2 hover:bg-muted">
                        <Menu size={22} />
                    </SheetTrigger>

                    <SheetContent side="left" className="w-64">
                        <SheetHeader>
                            <SheetTitle>Expense Tracker</SheetTitle>
                        </SheetHeader>

                        <NavigationLinks
                            onNavigate={() => setOpen(false)}
                        />
                    </SheetContent>
                </Sheet>
            </div>
        </>
    )
}

export default Sidebar
