"use client"

import { useEffect, useState } from "react"

export function StatsCounter() {
  const [businesses, setBusinesses] = useState(0)
  const [revenue, setRevenue] = useState(0)
  const [successRate, setSuccessRate] = useState(0)

  useEffect(() => {
    const animateCounter = (target: number, setter: (value: number) => void, duration = 2000) => {
      let start = 0
      const increment = target / (duration / 16)

      const timer = setInterval(() => {
        start += increment
        if (start >= target) {
          setter(target)
          clearInterval(timer)
        } else {
          setter(Math.floor(start))
        }
      }, 16)
    }

    animateCounter(847, setBusinesses)
    animateCounter(12, setRevenue)
    animateCounter(96, setSuccessRate)
  }, [])

  return (
    <div className="flex items-center space-x-8 pt-4">
      <div className="text-center">
        <div className="text-2xl font-bold text-orange-600">{businesses}+</div>
        <div className="text-sm text-muted-foreground">SA Businesses</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-orange-600">R{revenue}M+</div>
        <div className="text-sm text-muted-foreground">Revenue Generated</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-orange-600">{successRate}%</div>
        <div className="text-sm text-muted-foreground">Success Rate</div>
      </div>
    </div>
  )
}
