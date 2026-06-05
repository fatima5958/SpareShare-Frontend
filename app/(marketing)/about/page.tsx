import { Badge } from "@/components/ui/badge"
import { Heart, Globe, Users, ShieldCheck, Zap } from "lucide-react"
import Image from "next/image"

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 lg:py-32 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <Badge variant="outline" className="px-4 py-1">
                Our Story
              </Badge>
              <h1 className="text-4xl lg:text-6xl font-bold font-heading">
                Reducing Waste, <span className="text-primary">Empowering Communities.</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                SpareShare was founded on a simple belief: that surplus resources in our community should find their way
                to those who need them most, efficiently and transparently.
              </p>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-[2rem] blur-3xl" />
                <Image
                  src="/people-sharing-food-community.jpg"
                  alt="Our Mission"
                  width={600}
                  height={450}
                  className="relative rounded-[2rem] shadow-2xl border object-cover"
                />
              </div>
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold font-heading">Our Mission</h2>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    We aim to bridge the gap between resource surplus and community need across Pakistan. By
                    providing a secure, digital coordination layer, we enable restaurants, hotels, and households to
                    redirect high-quality surplus food and household items to verified NGOs.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-bold">Zero Waste</h3>
                    <p className="text-sm text-muted-foreground">
                      Minimizing landfill contributions through direct peer-to-peer donation.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <h3 className="font-bold">Community Led</h3>
                    <p className="text-sm text-muted-foreground">
                      Built on trust and direct coordination between local neighbors.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-3xl font-bold font-heading">Our Core Values</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                The principles that guide every feature we build and every connection we facilitate.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Transparency",
                  icon: Globe,
                  desc: "We ensure every item shared is tracked and its impact is visible to both parties.",
                },
                {
                  title: "Safety First",
                  icon: ShieldCheck,
                  desc: "Rigorous verification for NGOs and clear safety guidelines for food handling.",
                },
                {
                  title: "Dignity",
                  icon: Heart,
                  desc: "Respecting the privacy and dignity of those receiving support at all times.",
                },
              ].map((value, i) => (
                <div key={i} className="p-8 bg-background rounded-2xl shadow-sm border text-center space-y-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold">{value.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{value.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
