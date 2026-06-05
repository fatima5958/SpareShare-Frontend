"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Package,
  ListPlus,
  MessageSquare,
  User,
  Settings,
  Search,
  ClipboardList,
  Users,
  Shield,
  Flag,
} from "lucide-react"

type UserRole = "contributor" | "receiver" | "admin"

interface DashboardSidebarProps {
  role: UserRole
}

const contributorLinks = [
  { href: "/contributor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contributor/post-item", label: "Post Item", icon: ListPlus },
  { href: "/contributor/my-listings", label: "My Listings", icon: Package },
  { href: "/contributor/messages", label: "Messages", icon: MessageSquare },
  { href: "/contributor/profile", label: "Profile Settings", icon: User },
]

const receiverLinks = [
  { href: "/receiver/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/receiver/browse", label: "Browse Items", icon: Search },
  { href: "/receiver/my-requests", label: "My Requests", icon: ClipboardList },
  { href: "/receiver/messages", label: "Messages", icon: MessageSquare },
  { href: "/receiver/profile", label: "Profile Settings", icon: User },
]

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Manage Users", icon: Users },
  { href: "/admin/listings", label: "Manage Listings", icon: Package },
  { href: "/admin/reports", label: "Reports", icon: Flag },
  { href: "/admin/settings", label: "Settings", icon: Shield },
]

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname()

  const links = role === "contributor" ? contributorLinks : role === "receiver" ? receiverLinks : adminLinks

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:bg-muted/40">
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{link.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
