"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { PieChart, TrendingUp, Map, Target } from "lucide-react"

export function AdminAnalyticsUI() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Category Distribution Mock */}
      <Card className="border-2 rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />
            Top Donation Categories
          </CardTitle>
          <CardDescription className="text-[10px]">Distribution by volume</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {[
            { label: "Fresh Food", val: "42%", color: "bg-primary" },
            { label: "Groceries", val: "28%", color: "bg-accent" },
            { label: "Clothing", val: "18%", color: "bg-blue-500" },
            { label: "Others", val: "12%", color: "bg-muted" },
          ].map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-muted-foreground">{item.label}</span>
                <span className="font-bold">{item.val}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                <div className={cn("h-full rounded-full transition-all", item.color)} style={{ width: item.val }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* High Demand Areas Mock */}
      <Card className="border-2 rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Map className="h-4 w-4 text-orange-500" />
            High Demand Hubs
          </CardTitle>
          <CardDescription className="text-[10px]">Requests per location</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-4">
            {[
              { city: "Sandton, JHB", count: "1,248", trend: "+14%" },
              { city: "Cape Town CBD", count: "892", trend: "+8%" },
              { city: "Soweto, JHB", count: "743", trend: "+22%" },
              { city: "Durban Central", count: "512", trend: "-2%" },
            ].map((area) => (
              <div
                key={area.city}
                className="flex items-center justify-between py-1 border-b last:border-0 border-muted/50"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold">{area.city}</p>
                  <p className="text-[10px] text-muted-foreground">Active Hub</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold">{area.count}</p>
                  <p
                    className={`text-[9px] font-medium ${area.trend.startsWith("+") ? "text-green-600" : "text-red-500"}`}
                  >
                    {area.trend}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Platform Impact Mock */}
      <Card className="border-2 rounded-2xl bg-primary text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full" />
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="h-5 w-5" />
            Impact Forecast
          </CardTitle>
          <CardDescription className="text-primary-foreground/70">Projected shared value</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="text-4xl font-bold">R2.4M</div>
            <p className="text-xs text-primary-foreground/80 mt-1 flex items-center">
              <TrendingUp className="h-3 w-3 mr-1" />
              On track for Q1 target
            </p>
          </div>
          <div className="pt-4 border-t border-white/20">
            <div className="flex justify-between items-end">
              {[40, 65, 55, 85, 75, 95].map((h, i) => (
                <div
                  key={i}
                  className="w-4 bg-white/20 rounded-t-sm transition-all hover:bg-white/40 cursor-help"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <p className="text-[10px] text-center mt-3 text-primary-foreground/60 uppercase tracking-widest font-bold">
              6 Month Growth Trend
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

import { cn } from "@/lib/utils"
