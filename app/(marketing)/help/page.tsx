"use client"

import type React from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, User, Package, Heart, ShieldCheck, Headphones } from "lucide-react"

export default function HelpCenterPage() {
  const categories = [
    { name: "Account", icon: User, questions: 4 },
    { name: "Posting Items", icon: Package, questions: 6 },
    { name: "Requests", icon: Heart, questions: 5 },
    { name: "Safety", icon: ShieldCheck, questions: 4 },
    { name: "Admin Support", icon: Headphones, questions: 3 },
  ]

  const faqs = [
    {
      category: "Account",
      question: "How do I verify my organization?",
      answer:
        "To verify your organization, go to your profile settings and upload your NPO/NGO registration documents. Our admin team will review them within 24-48 hours.",
    },
    {
      category: "Posting Items",
      question: "What items can I donate?",
      answer:
        "You can donate surplus food (fresh or packaged), clothing, small appliances, household bundles, and more. All food must be within its 'best by' or 'expiry' date.",
    },
    {
      category: "Safety",
      question: "How is my data protected?",
      answer:
        "SpareShare uses industry-standard encryption to protect your data. We never share your precise location until a request is approved by you.",
    },
    // More FAQs would go here...
  ]

  return (
    <div className="space-y-16 py-12">
      {/* Hero */}
      <section className="container mx-auto px-4 text-center space-y-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold font-heading">How can we help you?</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Find answers to frequently asked questions or get in touch with our support team.
          </p>
        </div>
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search help articles..." className="pl-12 h-14 rounded-2xl shadow-xl border-2" />
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {categories.map((cat) => (
            <Card
              key={cat.name}
              className="p-6 text-center space-y-4 hover:border-primary transition-all cursor-pointer group rounded-2xl border-2"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto group-hover:bg-primary group-hover:text-white transition-colors">
                <cat.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold">{cat.name}</h3>
                <p className="text-xs text-muted-foreground">{cat.questions} articles</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="container mx-auto px-4 max-w-4xl space-y-8">
        <h2 className="text-3xl font-bold font-heading text-center">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border-2 rounded-2xl px-6 mb-4 bg-muted/20 border-transparent hover:border-primary/20 transition-all"
            >
              <AccordionTrigger className="text-left font-bold py-6 hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Contact CTA */}
      <section className="container mx-auto px-4">
        <div className="bg-accent p-12 rounded-[2.5rem] text-accent-foreground text-center space-y-6">
          <h2 className="text-3xl font-bold font-heading">Still have questions?</h2>
          <p className="text-lg opacity-80 max-w-xl mx-auto">
            Our friendly support team is here to help you with any platform-related issues.
          </p>
          <Button size="lg" className="rounded-full px-12 h-14 text-lg font-bold shadow-xl shadow-primary/20">
            Contact Support
          </Button>
        </div>
      </section>
    </div>
  )
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}
