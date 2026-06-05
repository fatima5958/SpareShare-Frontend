import { ShieldCheck, AlertTriangle, Users, CheckCircle2, Info } from "lucide-react"

export default function SafetyGuidelinesPage() {
  const guidelines = [
    {
      title: "Food Safety",
      desc: "Always check expiry dates and packaging integrity before listing. Fresh food should be handled with clean hands and stored properly until pickup.",
      icon: ShieldCheck,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Pickup Safety",
      desc: "Meet in public, well-lit areas. If collecting from a home, bring a friend and let someone know your location. Trust your instincts.",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Reporting Abuse",
      desc: "If you encounter suspicious behavior, inappropriate items, or harassment, use the 'Report' feature immediately. We review all reports within 24 hours.",
      icon: AlertTriangle,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
  ]

  return (
    <div className="space-y-24 py-16">
      {/* Header */}
      <section className="container mx-auto px-4 text-center space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-tight">Community Safety First</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          Safety and trust are the foundations of SpareShare. We've built protocols to ensure every interaction is
          secure and every donation is helpful.
        </p>
      </section>

      {/* Main Guidelines */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {guidelines.map((g) => (
            <div
              key={g.title}
              className="p-10 rounded-[2.5rem] border-2 space-y-6 hover:shadow-xl transition-all bg-background"
            >
              <div className={`w-14 h-14 ${g.bg} ${g.color} rounded-2xl flex items-center justify-center`}>
                <g.icon className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-bold font-heading">{g.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{g.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Food Checklist */}
      <section className="container mx-auto px-4 max-w-5xl">
        <div className="bg-muted/50 p-12 rounded-[2.5rem] border-2 border-dashed border-primary/20 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold font-heading">Donation Checklist</h2>
            <p className="text-muted-foreground">Please follow this guide before listing any item.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                What to Accept
              </h3>
              <ul className="space-y-4">
                {[
                  "Packaged food within expiry date",
                  "Fresh produce in good condition",
                  "Clean clothing without major damage",
                  "Functioning household appliances",
                  "Unopened toiletries and hygiene products",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                What to Avoid
              </h3>
              <ul className="space-y-4">
                {[
                  "Expired medications or perishables",
                  "Alcohol or tobacco products",
                  "Heavily stained or torn items",
                  "Broken glass or dangerous tools",
                  "Items that violate local laws",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Alert Card */}
      <section className="container mx-auto px-4 max-w-4xl">
        <div className="bg-red-50 border-2 border-red-200 p-8 rounded-3xl flex items-start gap-6">
          <div className="w-12 h-12 bg-red-600 text-white rounded-xl flex items-center justify-center shrink-0">
            <Info className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-red-700">A Note on Food Allergies</h3>
            <p className="text-sm text-red-600/80 leading-relaxed">
              Receivers are encouraged to communicate clearly about allergies. Contributors should list ingredients
              whenever possible, especially for home-cooked or prepared meals. SpareShare is a facilitator and cannot
              guarantee the absence of allergens.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
