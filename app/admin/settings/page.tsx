"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Bell, LayoutGrid, ScrollText, Save } from "lucide-react"

export default function AdminSettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">Platform Settings</h1>
        <p className="text-muted-foreground">Configure global moderation rules and platform behavior.</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 border h-12 rounded-xl">
          <TabsTrigger value="general" className="rounded-lg px-8 h-10">
            <LayoutGrid className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg px-8 h-10">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg px-8 h-10">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="logs" className="rounded-lg px-8 h-10">
            <ScrollText className="h-4 w-4 mr-2" />
            Audit Logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-2 rounded-2xl">
              <CardHeader>
                <CardTitle>Moderation Rules</CardTitle>
                <CardDescription>Control how content is approved on the platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-2">
                  <div className="space-y-0.5">
                    <Label>Auto-approve Listings</Label>
                    <p className="text-xs text-muted-foreground">
                      Listings from verified organizations bypass manual review.
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                  <div className="space-y-0.5">
                    <Label>AI Content Scanning</Label>
                    <p className="text-xs text-muted-foreground">
                      Automatically scan images for inappropriate content.
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 rounded-2xl">
              <CardHeader>
                <CardTitle>Category Management</CardTitle>
                <CardDescription>Manage available listing categories.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input placeholder="New category name..." className="h-10 rounded-xl" />
                  <Button variant="outline" className="rounded-xl bg-transparent">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {["Fresh Food", "Groceries", "Clothes", "Appliances"].map((cat) => (
                    <div
                      key={cat}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-xs font-bold flex items-center gap-2 border border-primary/20"
                    >
                      {cat}
                      <button className="hover:text-red-500">×</button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="border-2 rounded-2xl">
            <CardHeader>
              <CardTitle>Admin Notifications</CardTitle>
              <CardDescription>Choose which platform events trigger an email alert.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                "New User Registration",
                "High Priority Report Filed",
                "NGO Verification Document Uploaded",
                "System Health Alert",
              ].map((item) => (
                <div key={item} className="flex items-center justify-between space-x-2">
                  <Label className="font-medium">{item}</Label>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="ghost" className="rounded-xl px-8 h-12">
          Discard Changes
        </Button>
        <Button className="rounded-xl px-12 h-12 font-bold shadow-xl shadow-primary/20">
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  )
}
