"use client"

import React from "react"

export function SantaHatIcon({ className = "w-11 h-11" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 40C17 21 31 12 46 18C52 20 56 26 58 32L47 35C44 28 38 24 31 25C25 26 21 31 19 40H14Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M55 30C58 29 61 31 61 34C61 37 58 39 55 38C52 37 51 34 52 32"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      <rect
        x="10"
        y="39"
        width="36"
        height="10"
        rx="5"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function PineTreeOrnament({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M24 6L12 22H36L24 6Z" fill="#16A34A" />
      <path d="M24 16L10 33H38L24 16Z" fill="#15803D" />
      <rect x="21" y="33" width="6" height="7" rx="1.5" fill="#92400E" />
      <circle cx="24" cy="14" r="2" fill="#FACC15" />
      <circle cx="19" cy="25" r="2" fill="#EF4444" />
      <circle cx="29" cy="27" r="2" fill="#38BDF8" />
    </svg>
  )
}

export function CandyCaneIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 38V18C18 11.9249 22.9249 7 29 7C35.0751 7 40 11.9249 40 18"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M18 34V24M18 17C18.5 12 22 8.5 27 7.3M34.5 8.5L39.5 13.5"
        stroke="#EF4444"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function FestiveLightsStrip() {
  const bulbs = [
    { color: "#EF4444", shadow: "rgba(239,68,68,0.85)" },
    { color: "#FACC15", shadow: "rgba(250,204,21,0.85)" },
    { color: "#22C55E", shadow: "rgba(34,197,94,0.85)" },
    { color: "#38BDF8", shadow: "rgba(56,189,248,0.85)" },
    { color: "#F97316", shadow: "rgba(249,115,22,0.85)" },
    { color: "#EF4444", shadow: "rgba(239,68,68,0.85)" },
    { color: "#22C55E", shadow: "rgba(34,197,94,0.85)" },
    { color: "#FACC15", shadow: "rgba(250,204,21,0.85)" },
  ]

  return (
    <div className="w-full overflow-hidden py-1" aria-hidden="true">
      <div className="flex items-center justify-around gap-2 px-4 border-t border-dashed border-white/25 pt-2">
        {bulbs.map((bulb, idx) => (
          <span
            key={idx}
            className="w-2.5 h-3.5 rounded-full animate-pulse"
            style={{
              backgroundColor: bulb.color,
              boxShadow: `0 0 10px ${bulb.shadow}`,
              animationDelay: `${idx * 180}ms`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
