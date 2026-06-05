"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from "lucide-react"

export default function ContactUsPage() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-32 max-w-2xl text-center space-y-8">
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto text-white shadow-2xl shadow-primary/30 animate-in zoom-in duration-500">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold font-heading">Message Sent!</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Thank you for reaching out. Our team will get back to you at the email address provided within 24 hours.
          </p>
        </div>
        <Button
          size="lg"
          variant="outline"
          className="rounded-full px-12 bg-transparent"
          onClick={() => setSubmitted(false)}
        >
          Send Another Message
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16 space-y-20">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-tight">Get in Touch</h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Have questions about the platform, partnership inquiries, or need support? We're here to help.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-16 items-start">
        {/* Contact Info */}
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-8">
            <h2 className="text-2xl font-bold font-heading">Contact Information</h2>
            <div className="space-y-6">
              {[
                { icon: Mail, label: "Email", value: "hello@spareshare.com" },
                { icon: Phone, label: "Phone", value: "+923000000000" },
                { icon: MapPin, label: "Office", value: "123 Pakistan" },
                { icon: MessageSquare, label: "Live Chat", value: "Available 8am - 5pm SAST" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      {item.label}
                    </div>
                    <div className="font-bold">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-8 bg-muted/50 rounded-[2rem] border-2 border-dashed border-primary/20 space-y-4">
            <h3 className="font-bold">Partner with Us</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Are you a corporate business looking to handle large-scale food surplus? Let's discuss a customized
              integration for your organization.
            </p>
            <Button variant="link" className="p-0 h-auto font-bold text-primary">
              Learn about partnerships →
            </Button>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-3">
          <div className="bg-background border-2 shadow-2xl rounded-[2.5rem] p-8 md:p-12 space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-heading">Send a Message</h2>
              <p className="text-muted-foreground">Fill out the form below and we'll respond shortly.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="John Doe" required className="h-12 rounded-xl focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    required
                    className="h-12 rounded-xl focus:ring-primary"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="How can we help?"
                  required
                  className="h-12 rounded-xl focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Your Message</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us more about your inquiry..."
                  className="min-h-[160px] rounded-xl focus:ring-primary"
                  required
                />
              </div>
              <Button type="submit" size="lg" className="w-full h-14 rounded-xl font-bold text-lg">
                <Send className="mr-2 h-5 w-5" />
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
