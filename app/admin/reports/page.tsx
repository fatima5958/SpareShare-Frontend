"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Flag, ShieldAlert, AlertTriangle, Eye, CheckCircle, User, Package, Loader2, XCircle } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

export default function ReportsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState<any[]>([])
  const [auditLogs, setAuditLogs] = useState<any[]>([])
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      // 1. Fetch reported flags
      const reportsRes = await apiClient.get("/reports")
      setReports(reportsRes.data.reports || [])

      // 2. Fetch system audit logs
      const logsRes = await apiClient.get("/admin/audit-logs")
      setAuditLogs(logsRes.data.data?.logs || logsRes.data.logs || [])
    } catch (error) {
      console.error("Failed to load reports/audit data:", error)
      toast({
        title: "Query Error",
        description: "Could not retrieve live moderation dashboard feeds.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleResolveReport = async (reportId: string, newStatus: "resolved" | "rejected") => {
    setActionLoadingId(reportId)
    try {
      await apiClient.patch(`/reports/${reportId}`, { status: newStatus })
      toast({
        title: `Report status updated`,
        description: `Flag report has been marked as ${newStatus}.`,
      })
      await fetchData()
    } catch (error: any) {
      toast({
        title: "Resolution Failed",
        description: error.response?.data?.message || "Could not update report status.",
        variant: "destructive",
      })
    } finally {
      setActionLoadingId(null)
    }
  }

  if (loading && reports.length === 0 && auditLogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse text-sm">Synchronizing platform investigation queue...</p>
      </div>
    )
  }

  const openReports = reports.filter((r) => r.status === "pending").length
  const resolvedReports = reports.filter((r) => r.status === "resolved").length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">Reports & Moderation</h1>
        <p className="text-muted-foreground">Manage community reports and investigate flagged activity.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <Card className="border-2 border-red-100 bg-red-50/20">
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium text-red-700">Open Reports</CardTitle>
            <ShieldAlert className="h-4 w-4 text-red-600 absolute top-6 right-6" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700">{openReports}</div>
            <p className="text-xs text-red-600/70 mt-1">Requires investigation</p>
          </CardContent>
        </Card>
        <Card className="border-2 border-emerald-100 bg-emerald-50/20">
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium text-emerald-700">Resolved Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-600 absolute top-6 right-6" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700">{resolvedReports}</div>
            <p className="text-xs text-emerald-600/70 mt-1 font-medium">Flag reports completed</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold font-heading">Active Investigation Queue</h2>
        <div className="grid gap-4">
          {reports.map((report) => {
            const reportId = report._id || report.id
            const isActionLoading = actionLoadingId === reportId
            const reportedItem = report.targetItem || {}
            const reporter = report.reportedBy || {}
            
            return (
              <Card key={reportId} className="border-2 group hover:border-red-200 transition-all">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Flag className="h-6 w-6 text-red-600" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-bold capitalize">{report.reason || "Inappropriate Content"}</h3>
                          <Badge
                            variant={report.status === "pending" ? "destructive" : "secondary"}
                            className="uppercase text-[9px] h-4"
                          >
                            {report.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Reported by <span className="font-bold text-foreground">{reporter.fullName || "Community Member"}</span> ({reporter.email || "Unknown"}) on{" "}
                          {new Date(report.createdAt).toLocaleDateString()}
                        </div>
                        {report.description && (
                          <p className="text-xs text-muted-foreground bg-muted/40 p-2 rounded-lg border italic mt-2">
                            "{report.description}"
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          {reportedItem.title && (
                            <div className="text-xs flex items-center gap-1.5 text-muted-foreground bg-muted px-2 py-1 rounded-lg">
                              <Package className="h-3 w-3 text-primary" />
                              Item: {reportedItem.title} ({reportedItem.category})
                            </div>
                          )}
                          {report.targetUser && (
                            <div className="text-xs flex items-center gap-1.5 text-muted-foreground bg-muted px-2 py-1 rounded-lg">
                              <User className="h-3 w-3 text-amber-600" />
                              Reported User: {report.targetUser.fullName} ({report.targetUser.role})
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {report.status === "pending" && (
                      <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolveReport(reportId, "rejected")}
                          disabled={isActionLoading}
                          className="rounded-lg h-9 bg-transparent border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Dismiss
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleResolveReport(reportId, "resolved")}
                          disabled={isActionLoading}
                          className="rounded-lg h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Resolve Flag
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {reports.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed rounded-[2rem] bg-muted/20">
              <CheckCircle className="h-10 w-10 text-muted-foreground mx-auto mb-2 text-green-500" />
              <p className="text-sm text-muted-foreground font-semibold">Moderation queue is empty!</p>
            </div>
          )}
        </div>
      </div>

      <Card className="border-2 border-muted border-dashed">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Audit Logs
            </CardTitle>
            <CardDescription>Recent moderation and transactional actions performed by the system.</CardDescription>
          </div>
          <Button onClick={fetchData} variant="outline" size="sm" className="rounded-lg bg-transparent border-2">
            Refresh Logs
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm max-h-[350px] overflow-y-auto pr-2">
            {auditLogs.map((log) => {
              const auditUser = log.userId || {}
              return (
                <div key={log._id || log.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <User className="h-3 w-3 text-primary" />
                  </div>
                  <div>
                    <span className="font-bold">{auditUser.fullName || "System/Admin"}</span> ({auditUser.role || "role-not-resolved"}):{" "}
                    <span className="text-foreground font-medium">{log.details}</span>.
                    {log.ipAddress && (
                      <span className="text-[10px] text-muted-foreground ml-2">IP: {log.ipAddress}</span>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })}

            {auditLogs.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No audit logs recorded yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
