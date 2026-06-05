"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Heart, Menu, User, LogOut, Settings, LayoutDashboard } from "lucide-react"
import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/context/AuthContext"

type UserRole = "guest" | "contributor" | "receiver" | "admin"

interface NavbarProps {
  role?: UserRole
  userName?: string
}

export function Navbar({ role = "guest", userName }: NavbarProps) {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const isAuthenticated = role !== "guest"

  useEffect(() => {
    if (role === "guest" || !user) {
      setUnreadCount(0)
      return
    }
    const fetchUnreadCount = async () => {
      try {
        const res = await apiClient.get("/notifications")
        const notifs = res.data.notifications || []
        const unread = notifs.filter((n: any) => !n.isRead).length
        setUnreadCount(unread)
      } catch (err) {
        console.error("Failed to load notifications count in Navbar:", err)
      }
    }
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 15000)
    return () => clearInterval(interval)
  }, [role])

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="w-9 h-9 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
            <Heart className="h-5 w-5 text-white" fill="white" />
          </div>
          <span className="font-bold text-xl">SpareShare</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {role === "guest" && (
            <>
              <Link href="/#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
                How It Works
              </Link>
              <Link href="/about" className="text-sm font-medium hover:text-primary transition-colors">
                About
              </Link>
            </>
          )}
          {role === "contributor" && (
            <>
              <Link
                href="/contributor/dashboard"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Dashboard
              </Link>
              <Link href="/contributor/post-item" className="text-sm font-medium hover:text-primary transition-colors">
                Post Item
              </Link>
              <Link
                href="/contributor/my-listings"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                My Listings
              </Link>
            </>
          )}
          {role === "receiver" && (
            <>
              <Link href="/receiver/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/receiver/browse" className="text-sm font-medium hover:text-primary transition-colors">
                Browse Items
              </Link>
              <Link href="/receiver/my-requests" className="text-sm font-medium hover:text-primary transition-colors">
                My Requests
              </Link>
            </>
          )}
          {role === "admin" && (
            <>
              <Link href="/admin/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/admin/users" className="text-sm font-medium hover:text-primary transition-colors">
                Users
              </Link>
              <Link href="/admin/listings" className="text-sm font-medium hover:text-primary transition-colors">
                Listings
              </Link>
              <Link href="/admin/reports" className="text-sm font-medium hover:text-primary transition-colors">
                Reports
              </Link>
            </>
          )}
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-3">
          {!isAuthenticated ? (
            <>
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="bg-primary hover:bg-primary/90">
                  Sign Up
                </Button>
              </Link>
            </>
          ) : (
            <>
              {role === "contributor" && (
                <Link href="/contributor/messages">
                  <Button variant="ghost" size="sm" className="relative">
                    Messages
                    {unreadCount > 0 && (
                      <Badge className="ml-2 bg-accent text-accent-foreground">{unreadCount}</Badge>
                    )}
                  </Button>
                </Link>
              )}
              {role === "receiver" && (
                <Link href="/receiver/messages">
                  <Button variant="ghost" size="sm" className="relative">
                    Messages
                    {unreadCount > 0 && (
                      <Badge className="ml-2 bg-accent text-accent-foreground">{unreadCount}</Badge>
                    )}
                  </Button>
                </Link>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <span className="hidden sm:inline">{userName || "User"}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      href={
                        role === "contributor"
                          ? "/contributor/dashboard"
                          : role === "receiver"
                            ? "/receiver/dashboard"
                            : "/admin/dashboard"
                      }
                      className="flex items-center cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href={
                        role === "contributor"
                          ? "/contributor/profile"
                          : role === "receiver"
                            ? "/receiver/profile"
                            : "/admin/settings"
                      }
                      className="flex items-center cursor-pointer"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="flex items-center cursor-pointer text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {/* Mobile Menu Button */}
          <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-4 flex flex-col space-y-3">
            {role === "guest" && (
              <>
                <Link
                  href="/#how-it-works"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  How It Works
                </Link>
                <Link
                  href="/about"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About
                </Link>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Login
                  </Button>
                </Link>
              </>
            )}
            {role === "contributor" && (
              <>
                <Link
                  href="/contributor/dashboard"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/contributor/post-item"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Post Item
                </Link>
                <Link
                  href="/contributor/my-listings"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Listings
                </Link>
                <Link
                  href="/contributor/messages"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Messages
                </Link>
              </>
            )}
            {role === "receiver" && (
              <>
                <Link
                  href="/receiver/dashboard"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/receiver/browse"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Browse Items
                </Link>
                <Link
                  href="/receiver/my-requests"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  My Requests
                </Link>
                <Link
                  href="/receiver/messages"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Messages
                </Link>
              </>
            )}
            {role === "admin" && (
              <>
                <Link
                  href="/admin/dashboard"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/users"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Users
                </Link>
                <Link
                  href="/admin/listings"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Listings
                </Link>
                <Link
                  href="/admin/reports"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Reports
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
