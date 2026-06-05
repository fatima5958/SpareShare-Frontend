import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ArrowRight, ShieldCheck, Zap, Users, Globe } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Navbar } from "@/components/navbar"

export default function SpareShareLandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar role="guest" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden bg-muted/30">
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <Badge variant="outline" className="px-4 py-1 border-primary/20 bg-primary/5 text-primary">
                    Connecting Communities Through Sharing
                  </Badge>
                  <h1 className="text-5xl lg:text-7xl font-bold font-heading leading-tight tracking-tight">
                    Share Surplus, <span className="text-primary">Spread Hope.</span>
                  </h1>
                  <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                    SpareShare connects local businesses and households with surplus food and household items to NGOs
                    and individuals in need. Together, we can reduce waste and support our community.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/register">
                    <Button size="lg" className="px-8 h-12 text-base rounded-full shadow-lg shadow-primary/20">
                      Get Started Today
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="#how-it-works">
                    <Button
                      variant="outline"
                      size="lg"
                      className="px-8 h-12 text-base rounded-full bg-background/50 backdrop-blur-sm"
                    >
                      Learn How It Works
                    </Button>
                  </Link>
                </div>
                <div className="flex items-center space-x-8 pt-4">
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">1.2k+</span>
                    <span className="text-sm text-muted-foreground font-medium">Items Shared</span>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">450+</span>
                    <span className="text-sm text-muted-foreground font-medium">Active NGOs</span>
                  </div>
                  <div className="w-px h-10 bg-border" />
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">98%</span>
                    <span className="text-sm text-muted-foreground font-medium">Claim Rate</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-[2rem] blur-3xl" />
                <div className="relative bg-white p-2 rounded-[2rem] shadow-2xl overflow-hidden border">
                  <Image
                    src="/people-sharing-food-community.jpg"
                    alt="Community sharing food and items"
                    width={800}
                    height={600}
                    className="rounded-[1.5rem] object-cover"
                  />
                </div>
                {/* Floating Elements */}
                <div className="absolute top-10 -left-10 bg-white p-4 rounded-xl shadow-xl border animate-bounce-slow">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
                      <Zap className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">New Listing</div>
                      <div className="text-[10px] text-muted-foreground">Fresh Bread in Sandton</div>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-xl shadow-xl border animate-bounce-slow delay-75">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">Verified NGOs</div>
                      <div className="text-[10px] text-muted-foreground">Trusted by 400+ orgs</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold font-heading">The Problem We Are Solving</h2>
              <p className="text-lg text-muted-foreground">
                In a world where waste and want coexist, SpareShare bridges the gap.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Massive Food Waste",
                  desc: "One-third of all food produced globally is wasted, while millions go hungry.",
                  icon: Zap,
                },
                {
                  title: "Resource Gap",
                  desc: "Valuable household items end up in landfills because there's no easy way to donate them.",
                  icon: Globe,
                },
                {
                  title: "Inefficient Distribution",
                  desc: "NGOs often struggle to find consistent sources for food and supplies for their programs.",
                  icon: Users,
                },
              ].map((item, i) => (
                <div key={i} className="p-8 rounded-2xl bg-muted/50 border hover:shadow-lg transition-all">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm border flex items-center justify-center mb-6">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center space-y-4 mb-16">
              <Badge variant="outline" className="px-4 py-1">
                Our Process
              </Badge>
              <h2 className="text-3xl lg:text-5xl font-bold font-heading">Simple Steps to Make an Impact</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div className="space-y-12">
                {[
                  {
                    step: "01",
                    title: "Contributor Posts an Item",
                    desc: "Restaurants, hotels, or individuals post surplus items with photos and details.",
                  },
                  {
                    step: "02",
                    title: "Receiver Claims the Item",
                    desc: "Verified NGOs and individuals browse listings and request what they need.",
                  },
                  {
                    step: "03",
                    title: "Direct Coordination",
                    desc: "Both parties chat via our secure platform to arrange pickup or delivery.",
                  },
                  {
                    step: "04",
                    title: "Impact Tracked",
                    desc: "Every donation is recorded, showing the real-world difference being made.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 group">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary/20 flex items-center justify-center text-primary font-bold transition-colors group-hover:bg-primary group-hover:text-white">
                      {item.step}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold">{item.title}</h3>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-white p-8 rounded-[2rem] shadow-xl border">
                <Image
                  src="/app-interface-showing-listings.jpg"
                  alt="Platform interface"
                  width={500}
                  height={500}
                  className="rounded-xl border shadow-inner"
                />
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-primary text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-accent/20 rounded-full blur-3xl" />
          <div className="container mx-auto px-4 relative z-10 text-center space-y-8">
            <h2 className="text-4xl lg:text-6xl font-bold font-heading tracking-tight">Ready to Share the Spare?</h2>
            <p className="text-xl text-primary-foreground max-w-2xl mx-auto">
              Join hundreds of contributors and receivers making a daily difference in Pakistan. Register today and
              start your first impact journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register?role=contributor">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 px-8 h-12 font-bold rounded-full">
                  Register as Contributor
                </Button>
              </Link>
              <Link href="/register?role=receiver">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10 px-8 h-12 font-bold rounded-full bg-transparent"
                >
                  Register as Receiver
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="space-y-4">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Heart className="h-4 w-4 text-white" fill="white" />
                </div>
                <span className="font-bold text-lg">SpareShare</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Making community donation simple, transparent, and impactful across Pakistan.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/#how-it-works" className="hover:text-primary transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-primary transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-primary transition-colors">
                    Register
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-primary transition-colors">
                    Login
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Safety Guidelines
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Reporting
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Newsletter</h4>
              <p className="text-sm text-muted-foreground mb-4">Stay updated with our latest impact stories.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Email address"
                  className="bg-white border px-3 py-2 rounded-lg text-sm flex-1"
                />
                <Button size="sm">Join</Button>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t text-center text-xs text-muted-foreground">
            © 2026 SpareShare Platform. Built for Social Impact.
          </div>
        </div>
      </footer>
    </div>
  )
}
