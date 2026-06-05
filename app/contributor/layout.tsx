"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { useAuth } from "@/context/AuthContext"

export default function ContributorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login")
      } else if (user.role !== "contributor") {
        router.replace(user.role === "admin" ? "/admin/dashboard" : "/receiver/dashboard")
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm font-medium">Verifying session...</p>
      </div>
    )
  }

  if (!user || user.role !== "contributor") {
    return null
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar role="contributor" userName={user.fullName} />
      <div className="flex flex-1">
        <DashboardSidebar role="contributor" />
        <main className="flex-1 bg-muted/20 p-4 md:p-8">
          <div className="container mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
