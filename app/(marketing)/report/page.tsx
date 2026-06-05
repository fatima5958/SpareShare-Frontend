"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ShieldAlert, Flag, Camera, CheckCircle2, Info } from "lucide-react"

export default function ReportAbusePage() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-32 max-w-2xl text-center space-y-8">
        <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mx-auto text-white shadow-2xl shadow-red-600/30 animate-in zoom-in duration-500">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold font-heading">Report Submitted</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Your report has been logged and assigned a priority level. Our moderation team will investigate and take
            appropriate action. You will receive an update via email.
          </p>
        </div>
        <Button
          size="lg"
          variant="outline"
          className="rounded-full px-12 bg-transparent"
          onClick={() => setSubmitted(false)}
        >
          Go Back
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16 space-y-16">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto text-red-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight">Reporting & Abuse</h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Help us keep SpareShare safe. Use this form to report suspicious activity, inappropriate items, or harassment.
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="bg-background border-2 border-red-100 shadow-2xl rounded-[2.5rem] p-8 md:p-12 space-y-10">
          <div className="bg-red-50 p-6 rounded-2xl border-2 border-red-100 flex items-start gap-4">
            <Info className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 leading-relaxed">
              <strong>Important:</strong> All reports are handled confidentially. Our admin team will manually review
              the evidence provided before taking any action against a user or listing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label htmlFor="reason">Reason for Reporting</Label>
                <Select required>
                  <SelectTrigger id="reason" className="h-12 rounded-xl focus:ring-red-600">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                    <SelectItem value="misleading">Misleading Description</SelectItem>
                    <SelectItem value="expired">Expired or Unsafe Food</SelectItem>
                    <SelectItem value="harassment">Harassment or Abuse</SelectItem>
                    <SelectItem value="scam">Suspicious / Scam</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-url">Link or Item Name (if applicable)</Label>
                <Input
                  id="item-url"
                  placeholder="e.g. Fresh Tomatoes #123"
                  className="h-12 rounded-xl focus:ring-red-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Detailed Description</Label>
              <Textarea
                id="description"
                placeholder="Provide as much detail as possible to help us investigate..."
                className="min-h-[160px] rounded-xl focus:ring-red-600"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Supporting Evidence (Optional)</Label>
              <div className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center space-y-4 hover:bg-red-50 transition-colors cursor-pointer border-red-100">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                  <Camera className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium">Upload screenshots or photos</p>
                  <p className="text-xs text-muted-foreground">PNG or JPG (max. 5MB)</p>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full h-14 rounded-xl font-bold text-lg bg-red-600 hover:bg-red-700"
            >
              <Flag className="mr-2 h-5 w-5" />
              Submit Report
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
