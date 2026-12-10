"use client"

import { useEffect, useState } from "react"

const DISCORD_SERVER_URL = "https://discord.gg/JcKJ4TrMnu"

interface SuccessMessageProps {
  onRegisterAnother?: () => void
  registeredAt?: string
  registrationCode?: string
}

export function SuccessMessage({
  onRegisterAnother,
  registeredAt,
  registrationCode,
}: SuccessMessageProps) {
  const [dateLabel, setDateLabel] = useState<string>(registeredAt || "")

  useEffect(() => {
    if (!registeredAt) {
      const now = new Date()
      const formatted = now.toLocaleString("ro-RO", {
        timeZone: "Europe/Bucharest",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
      setDateLabel(formatted)
    }
  }, [registeredAt])

  const handleReset = () => {
    if (onRegisterAnother) {
      onRegisterAnother()
    } else {
      window.location.reload()
    }
  }

  return (
    <div className="text-center space-y-6 py-4">
      <div className="mx-auto w-24 h-24 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 border border-cyan-300/60 flex items-center justify-center shadow-lg shadow-sky-500/30">
        <span className="text-5xl">🏆</span>
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl sm:text-4xl font-black text-white">
          Registration Successful! 🔥
        </h2>
        <p className="text-lg sm:text-xl font-bold text-sky-200">
          Your team is locked in for NiceForcee!
        </p>
      </div>

      {registrationCode && (
        <div className="rounded-2xl bg-black/60 border-2 border-cyan-400/70 p-5 max-w-md mx-auto">
          <p className="text-xs uppercase tracking-widest text-cyan-300 font-bold">
            Codul tău unic de înscriere
          </p>
          <p className="text-2xl sm:text-3xl font-black text-white tracking-widest mt-1 select-all">
            {registrationCode}
          </p>
          <p className="text-xs text-sky-200/80 mt-2">
            Păstrează acest cod — este unic și nu se repetă.
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-gradient-to-b from-sky-600/50 to-blue-800/60 border border-sky-300/50 p-5 sm:p-6 max-w-xl mx-auto text-sky-100 text-sm sm:text-base leading-relaxed">
        Congratulations! Your team registration for <strong>NiceForcee</strong> has been
        confirmed and sent to our Discord channel. Prepare your squad, strategize your
        gameplay, and get ready to dominate the battlefield!
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto text-center">
        <div className="rounded-xl bg-sky-950/80 border border-sky-400/40 p-4">
          <p className="text-xs uppercase tracking-widest text-sky-300 font-bold">
            Data înscrierii
          </p>
          <p className="text-lg sm:text-xl font-extrabold text-white mt-1">
            {dateLabel || "Acum"}
          </p>
        </div>

        <div className="rounded-xl bg-sky-950/80 border border-sky-400/40 p-4">
          <p className="text-xs uppercase tracking-widest text-sky-300 font-bold">
            Team Status
          </p>
          <p className="text-lg sm:text-xl font-extrabold text-cyan-200 mt-1">
            ✓ Înscris în NiceForcee
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          href={DISCORD_SERVER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-white font-extrabold tracking-wider uppercase border border-cyan-200/70 shadow-lg transition-all"
        >
          Intră pe Discord
        </a>

        <button
          type="button"
          onClick={handleReset}
          className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-extrabold tracking-wider uppercase border border-sky-300/70 shadow-lg transition-all"
        >
          Register Another Team
        </button>
      </div>

      <p className="text-xs sm:text-sm text-sky-300/80">
        NiceForcee Tournament • May the best team win! 🔥
      </p>
    </div>
  )
}
