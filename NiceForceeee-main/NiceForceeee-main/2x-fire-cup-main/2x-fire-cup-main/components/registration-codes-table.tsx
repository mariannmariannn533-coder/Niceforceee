"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const DISCORD_INVITE_URL = "https://discord.gg/JcKJ4TrMnu"
const USED_IDS_STORAGE_KEY = "niceforcee_used_uids_v1"
const GENERATED_CODES_STORAGE_KEY = "niceforcee_generated_codes_v1"
const REGISTRATIONS_STORAGE_KEY = "niceforcee_registrations_v1"

// Setează aici data și ora la care se închid înscrierile și începe turneul
const REGISTRATION_CLOSED = process.env.NEXT_PUBLIC_REGISTRATION_CLOSED === "true"
const REGISTRATION_DEADLINE_ISO =
  process.env.NEXT_PUBLIC_REGISTRATION_DEADLINE_ISO || "2026-12-10T20:30:00+02:00"

function isRegistrationClosedNow(nowMs: number = Date.now()): boolean {
  if (REGISTRATION_CLOSED) return true
  const deadlineMs = Date.parse(REGISTRATION_DEADLINE_ISO)
  if (Number.isNaN(deadlineMs)) return false
  return nowMs >= deadlineMs
}

function formatDeadlineLabel(isoString: string): string {
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return isoString
  return parsed.toLocaleString("ro-RO", {
    timeZone: "Europe/Bucharest",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function formatRemainingDuration(isoString: string, nowMs: number): string {
  if (REGISTRATION_CLOSED) return "Închis manual"
  const deadlineMs = Date.parse(isoString)
  if (Number.isNaN(deadlineMs)) return "Nesetat"
  const diff = deadlineMs - nowMs
  if (diff <= 0) return "00z 00h 00m 00s (Expirat)"

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const pad = (n: number) => String(n).padStart(2, "0")
  return `${days}z ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
}

interface SavedRegistration {
  code: string
  teamName: string
  name: string
  contact: string
  playerType: "duo" | ""
  gameType: "bermuda" | ""
  player1Name: string
  player1Uid: string
  player2Name: string
  player2Uid: string
  reserveUid: string
  transactionId: string
  createdAt: string
  channelCreated: boolean
}

function generateUniqueCode(existingCodes: string[]): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const normalizedExisting = existingCodes.map((c) => c.trim().toUpperCase())
  let code = ""
  do {
    code = ""
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
  } while (normalizedExisting.includes(code))
  return code
}

interface FormData {
  teamName: string
  name: string
  contact: string
  playerType: "duo" | ""
  gameType: "bermuda" | ""
  players: Array<{
    name: string
    uid: string
  }>
  reserveUid: string
  transactionId: string
}

function normalizeUid(value: string): string {
  return value.trim().toLowerCase()
}

export function RegistrationForm({
  onSubmitSuccess,
}: {
  onSubmitSuccess: (payload?: { code: string; registeredAt: string }) => void
}) {
  const [mounted, setMounted] = useState(false)
  const [nowMs, setNowMs] = useState<number>(0)
  const [formData, setFormData] = useState<FormData>({
    teamName: "",
    name: "",
    contact: "",
    playerType: "",
    gameType: "",
    players: [
      { name: "", uid: "" },
      { name: "", uid: "" },
    ],
    reserveUid: "",
    transactionId: "",
  })

  const [usedUids, setUsedUids] = useState<string[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setMounted(true)
    setNowMs(Date.now())

    const interval = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)

    try {
      const raw = window.localStorage.getItem(USED_IDS_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setUsedUids(parsed.map((x) => String(x)))
        }
      }
    } catch {
      setUsedUids([])
    }

    return () => window.clearInterval(interval)
  }, [])

  const closed = mounted ? isRegistrationClosedNow(nowMs) : false

  const isTeamNameFilled = formData.teamName.trim().length > 0
  const isNameFilled = formData.name.trim().length > 0
  const isContactValid = formData.contact.trim().length >= 2

  const canShowName = isTeamNameFilled
  const canShowContact = isNameFilled
  const canShowPlayerType = isContactValid
  const canShowPlayerDetails = canShowPlayerType && formData.playerType === "duo"
  const canShowGameType = canShowPlayerDetails
  const canShowPayment = canShowGameType && formData.gameType === "bermuda"

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.teamName.trim()) newErrors.teamName = "Team name is required"
    if (!formData.name.trim()) newErrors.name = "Name is required"
    if (!formData.contact.trim()) {
      newErrors.contact = "Discord username is required"
    } else if (formData.contact.trim().length < 2) {
      newErrors.contact = "Enter a valid Discord username"
    }

    if (!formData.playerType) newErrors.playerType = "Please select Duo"
    if (!formData.gameType) newErrors.gameType = "Please select Bermuda Full Map"

    const p1Name = formData.players[0].name.trim()
    const p1Uid = normalizeUid(formData.players[0].uid)
    const p2Name = formData.players[1].name.trim()
    const p2Uid = normalizeUid(formData.players[1].uid)
    const resUid = normalizeUid(formData.reserveUid)

    if (formData.playerType === "duo") {
      if (!p1Name) {
        newErrors.player0Name = "Numele tău de pe joc (Player 1) este obligatoriu"
      }

      if (!p1Uid) {
        newErrors.player0Uid = "ID-ul tău (Player 1) este obligatoriu"
      } else if (usedUids.includes(p1Uid)) {
        newErrors.player0Uid = "Acest ID a fost deja folosit la o înscriere!"
      }

      if (!p2Name) {
        newErrors.player1Name = "Numele jucătorului 2 este obligatoriu"
      }

      if (!p2Uid) {
        newErrors.player1Uid = "ID-ul jucătorului 2 este obligatoriu"
      } else if (usedUids.includes(p2Uid)) {
        newErrors.player1Uid = "Acest ID a fost deja folosit la o înscriere!"
      } else if (p1Uid && p2Uid === p1Uid) {
        newErrors.player1Uid = "Jucătorul 2 nu poate avea același ID ca Player 1!"
      }

      if (resUid) {
        if (usedUids.includes(resUid)) {
          newErrors.reserveUid = "Acest ID de rezervă a fost deja folosit!"
        } else if (resUid === p1Uid || resUid === p2Uid) {
          newErrors.reserveUid = "Rezerva trebuie să aibă un ID diferit de jucătorii titulari!"
        }
      }
    }

    if (!formData.transactionId.trim()) {
      newErrors.transactionId = "Please confirm the tournament rules in this field"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const saveUsedUids = () => {
    const newIds = [
      normalizeUid(formData.players[0].uid),
      normalizeUid(formData.players[1].uid),
      normalizeUid(formData.reserveUid),
    ].filter(Boolean)

    const merged = Array.from(new Set([...usedUids, ...newIds]))
    setUsedUids(merged)
    try {
      window.localStorage.setItem(USED_IDS_STORAGE_KEY, JSON.stringify(merged))
    } catch {
      // ignora erorile de storage
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError("")

    if (isRegistrationClosedNow(Date.now())) {
      setNowMs(Date.now())
      setSubmitError("Înscrierile s-au închis! Timpul a expirat și se dă startul.")
      return
    }

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const registeredAt = new Date().toLocaleString("ro-RO", {
        timeZone: "Europe/Bucharest",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })

      let existingCodes: string[] = []
      try {
        const rawCodes = window.localStorage.getItem(GENERATED_CODES_STORAGE_KEY)
        if (rawCodes) {
          const parsedCodes = JSON.parse(rawCodes)
          if (Array.isArray(parsedCodes)) {
            existingCodes = parsedCodes.map((c) => String(c))
          }
        }
      } catch {
        existingCodes = []
      }

      const uniqueCode = generateUniqueCode(existingCodes)
      const updatedCodes = Array.from(new Set([...existingCodes, uniqueCode]))

      const payload = {
        code: uniqueCode,
        teamName: formData.teamName.trim(),
        name: formData.name.trim(),
        contact: formData.contact.trim(),
        playerType: formData.playerType,
        gameType: formData.gameType,
        player1Name: formData.players[0].name.trim(),
        player1Uid: formData.players[0].uid.trim(),
        player2Name: formData.players[1].name.trim(),
        player2Uid: formData.players[1].uid.trim(),
        reserveUid: formData.reserveUid.trim(),
        transactionId: formData.transactionId.trim(),
      }

      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        throw new Error(data?.error || `Eroare server: ${res.status}`)
      }

      const newRegistration: SavedRegistration = {
        ...payload,
        createdAt: registeredAt,
        channelCreated: false,
      }

      try {
        window.localStorage.setItem(GENERATED_CODES_STORAGE_KEY, JSON.stringify(updatedCodes))
        const rawRegs = window.localStorage.getItem(REGISTRATIONS_STORAGE_KEY)
        const existingRegs: SavedRegistration[] = rawRegs ? JSON.parse(rawRegs) : []
        const nextRegs = [newRegistration, ...(Array.isArray(existingRegs) ? existingRegs : [])]
        window.localStorage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(nextRegs))
        window.dispatchEvent(new Event("niceforcee-registrations-updated"))
      } catch {
        // ignora erorile de storage
      }

      saveUsedUids()
      onSubmitSuccess({ code: uniqueCode, registeredAt })
    } catch (err) {
      console.error(err)
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Nu s-a putut trimite înscrierea. Încearcă din nou!"
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePlayerChange = (index: number, field: "name" | "uid", value: string) => {
    const newPlayers = [...formData.players]
    newPlayers[index][field] = value
    setFormData({ ...formData, players: newPlayers })
  }

  if (!mounted) {
    return null
  }

  const scheduleTable = (
    <div className="overflow-x-auto rounded-xl border border-orange-500/40 bg-black/50 backdrop-blur-sm">
      <table className="w-full text-left text-xs sm:text-sm text-orange-100">
        <thead className="bg-orange-950/60 text-orange-300 border-b border-orange-500/30">
          <tr>
            <th className="py-2.5 px-3 font-bold">Status Înscrieri</th>
            <th className="py-2.5 px-3 font-bold">Ora Închidere / Start</th>
            <th className="py-2.5 px-3 font-bold">Timp Rămas</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-2.5 px-3 font-semibold">
              {closed ? (
                <span className="text-red-400">Închise — Se dă startul</span>
              ) : (
                <span className="text-emerald-400">Deschise — Se mai pot face înscrieri</span>
              )}
            </td>
            <td className="py-2.5 px-3">{formatDeadlineLabel(REGISTRATION_DEADLINE_ISO)}</td>
            <td className="py-2.5 px-3 font-mono font-bold text-orange-300">
              {formatRemainingDuration(REGISTRATION_DEADLINE_ISO, nowMs)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )

  if (closed) {
    return (
      <div className="space-y-4">
        {scheduleTable}
        <div className="rounded-xl bg-red-950/50 border border-red-500/40 p-6 text-center space-y-2 backdrop-blur-sm">
          <h3 className="text-xl font-black text-red-300">Înscrierile s-au închis</h3>
          <p className="text-sm text-orange-200/85">
            Nu se mai pot trimite înscrieri deoarece timpul a expirat și începe turneul.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {scheduleTable}

      {/* Step 1: Team Details */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8 pb-4 border-b border-orange-500/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-600/50">
            1
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-red-300">
            Team Details
          </h2>
        </div>

        <div className="space-y-6">
          <div>
            <Label htmlFor="teamName" className="text-base text-orange-200 font-bold mb-3 block">
              Team Name
            </Label>
            <Input
              id="teamName"
              placeholder="Enter your team name"
              value={formData.teamName}
              onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
              className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 text-lg py-3 rounded-xl backdrop-blur-sm transition-all"
            />
            {errors.teamName && <p className="text-red-400 text-sm mt-2 font-medium">{errors.teamName}</p>}
          </div>

          {canShowName && (
            <div>
              <Label htmlFor="name" className="text-base text-orange-200 font-bold mb-3 block">
                Captain Name
              </Label>
              <Input
                id="name"
                placeholder="Enter captain name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 text-lg py-3 rounded-xl backdrop-blur-sm transition-all"
              />
              {errors.name && <p className="text-red-400 text-sm mt-2 font-medium">{errors.name}</p>}
            </div>
          )}

          {canShowContact && (
            <div>
              <Label htmlFor="contact" className="text-base text-orange-200 font-bold mb-3 block">
                Contact Number (Discord Username)
              </Label>
              <Input
                id="contact"
                placeholder="Numele tău de pe Discord (ex: @numediscord)"
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 text-lg py-3 rounded-xl backdrop-blur-sm transition-all"
              />
              {errors.contact && <p className="text-red-400 text-sm mt-2 font-medium">{errors.contact}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Player Type */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8 pb-4 border-b border-orange-500/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-600/50">
            2
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-red-300">
            Player Type
          </h2>
        </div>

        {canShowPlayerType && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, playerType: "duo" })}
                className={`px-5 py-2.5 rounded-full border text-sm font-semibold transition-all ${
                  formData.playerType === "duo"
                    ? "bg-orange-500 text-white border-orange-400"
                    : "bg-black/40 text-orange-200 border-orange-500/40 hover:border-orange-400 hover:bg-black/60"
                }`}
              >
                Duo
              </button>
            </div>
            {errors.playerType && <p className="text-red-400 text-sm mt-2 font-medium">{errors.playerType}</p>}
          </div>
        )}

        {canShowPlayerDetails && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-black/30 border border-orange-500/20 rounded-xl p-5 backdrop-blur-sm">
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="duoPlayer1Name" className="text-sm text-orange-200 font-semibold mb-2 block">
                      Nume de pe Joc (Player 1)
                    </Label>
                    <Input
                      id="duoPlayer1Name"
                      placeholder="Introdu numele tău din joc"
                      value={formData.players[0].name}
                      onChange={(e) => handlePlayerChange(0, "name", e.target.value)}
                      className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 py-2 rounded-lg backdrop-blur-sm transition-all text-sm"
                    />
                    {errors.player0Name && <p className="text-red-400 text-xs mt-1">{errors.player0Name}</p>}
                  </div>

                  <div>
                    <Label htmlFor="duoPlayer1Uid" className="text-sm text-orange-200 font-semibold mb-2 block">
                      ID-ul Tău (Player 1)
                    </Label>
                    <Input
                      id="duoPlayer1Uid"
                      placeholder="Introdu ID-ul tău din joc"
                      value={formData.players[0].uid}
                      onChange={(e) => handlePlayerChange(0, "uid", e.target.value)}
                      className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 py-2 rounded-lg backdrop-blur-sm transition-all text-sm"
                    />
                    {errors.player0Uid && <p className="text-red-400 text-xs mt-1">{errors.player0Uid}</p>}
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-orange-500/20 rounded-xl p-5 backdrop-blur-sm">
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="duoPlayer2Name" className="text-sm text-orange-200 font-semibold mb-2 block">
                      Nume Jucător 2 (Co-echipier)
                    </Label>
                    <Input
                      id="duoPlayer2Name"
                      placeholder="Numele jucătorului care joacă cu tine"
                      value={formData.players[1].name}
                      onChange={(e) => handlePlayerChange(1, "name", e.target.value)}
                      className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 py-2 rounded-lg backdrop-blur-sm transition-all text-sm"
                    />
                    {errors.player1Name && <p className="text-red-400 text-xs mt-1">{errors.player1Name}</p>}
                  </div>

                  <div>
                    <Label htmlFor="duoPlayer2Uid" className="text-sm text-orange-200 font-semibold mb-2 block">
                      ID Jucător 2 (Co-echipier)
                    </Label>
                    <Input
                      id="duoPlayer2Uid"
                      placeholder="ID-ul jucătorului care joacă cu tine"
                      value={formData.players[1].uid}
                      onChange={(e) => handlePlayerChange(1, "uid", e.target.value)}
                      className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 py-2 rounded-lg backdrop-blur-sm transition-all text-sm"
                    />
                    {errors.player1Uid && <p className="text-red-400 text-xs mt-1">{errors.player1Uid}</p>}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-black/30 border border-orange-500/20 rounded-xl p-5 backdrop-blur-sm">
              <Label htmlFor="reserveUid" className="text-sm text-orange-200 font-semibold mb-2 block">
                Al Doilea ID / Rezervă (Opțional — dacă nu poate jucătorul 2)
              </Label>
              <Input
                id="reserveUid"
                placeholder="Introdu ID-ul jucătorului de rezervă (dacă este cazul)"
                value={formData.reserveUid}
                onChange={(e) => setFormData({ ...formData, reserveUid: e.target.value })}
                className="bg-black/40 border-orange-500/30 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 py-2 rounded-lg backdrop-blur-sm transition-all text-sm"
              />
              {errors.reserveUid && <p className="text-red-400 text-xs mt-1">{errors.reserveUid}</p>}
              <p className="text-xs text-orange-200/70 mt-2">
                Poți trece aici al doilea ID / rezerva în cazul în care co-echipierul nu poate intra.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Game Type */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8 pb-4 border-b border-orange-500/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-600/50">
            3
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-red-300">
            Game Type
          </h2>
        </div>

        {canShowGameType && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, gameType: "bermuda" })}
                className={`px-5 py-2.5 rounded-full border text-sm font-semibold transition-all ${
                  formData.gameType === "bermuda"
                    ? "bg-orange-500 text-white border-orange-400"
                    : "bg-black/40 text-orange-200 border-orange-500/40 hover:border-orange-400 hover:bg-black/60"
                }`}
              >
                Bermuda Full Map
              </button>
            </div>
            {errors.gameType && <p className="text-red-400 text-sm mt-2 font-medium">{errors.gameType}</p>}
          </div>
        )}
      </div>

      {/* Step 4: Payment Method & Rules */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-8 pb-4 border-b border-orange-500/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-600/50">
            4
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-300 to-red-300">
            Payment Method
          </h2>
        </div>

        {canShowPayment && (
          <div className="bg-gradient-to-br from-indigo-900/25 via-purple-900/15 to-orange-900/20 border border-indigo-400/40 rounded-xl p-6 backdrop-blur-sm">
            <div className="text-center space-y-3">
              <h3 className="text-xl font-bold text-orange-200">Discord Server – NiceForcee</h3>
              <p className="text-sm text-orange-200/80">
                Intră pe serverul de Discord pentru detalii despre înscriere, ID &amp; Parolă și suport:
              </p>
              <div className="pt-2">
                <a
                  href={DISCORD_INVITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm sm:text-base break-all transition-all"
                >
                  {DISCORD_INVITE_URL}
                </a>
              </div>
            </div>
          </div>
        )}

        <div className="bg-black/30 border border-orange-500/20 rounded-xl p-6 backdrop-blur-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-300 text-xl">📜</span>
              <h4 className="text-lg font-bold text-orange-200">
                Enter Transaction ID — Regulament Prima Ediție NiceForcee
              </h4>
            </div>

            <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 mb-4 space-y-3">
              <p className="text-orange-200 text-sm font-bold">
                Bine ați venit la prima Ediție de Turneu NiceForcee!
              </p>

              <ul className="text-orange-200/90 text-xs sm:text-sm space-y-2 list-disc list-inside">
                <li>
                  <strong>Platformă:</strong> Mobil – iOS / Android ✅. PC-ul și Mobilador sunt strict interzise!
                </li>
                <li>
                  <strong>Anti-Cheat (Garena Free Fire):</strong> Hack-urile sau orice altă formă de trișare duc instant la descalificare și ban la turneele NiceForcee.
                </li>
                <li>
                  <strong>Naționalitate:</strong> Fără persoane din altă naționalitate (Europa etc.) — doar naționalitatea românească poate participa 🇷🇴.
                </li>
                <li>
                  <strong>Prezentarea la Check:</strong> Dacă un membru al organizării are bănuieli că un participant încalcă regulile prin trișare sau hack, acesta este obligat să vină la Check; neprezentarea poate duce la descalificare.
                </li>
                <li>
                  <strong>Hărți:</strong> Hărțile standard folosite în rotație sunt Bermuda, Purgatory și Kalahari (în acest turneu se joacă Bermuda Full Map).
                </li>
                <li>
                  <strong>Înscriere:</strong> Fiecare jucător trebuie să se înscrie cu numele exact din joc (IGN) și codul unic (UID). Schimbarea de cont în timpul turneului este strict interzisă.
                </li>
                <li>
                  <strong>Rezerve:</strong> Echipele pot avea 1 jucător de rezervă înregistrat, dar nu sunt permise schimbări în timpul unui meci.
                </li>
                <li>
                  <strong>Deconectare:</strong> Dacă un jucător se deconectează, trebuie să revină în joc imediat. Dacă o întreagă echipă se deconectează, riscă pierderea meciului respectiv.
                </li>
                <li>
                  <strong>Întârzieri:</strong> Echipele trebuie să intre în room în termen de 5–10 minute de la primirea ID-ului și a parolei. Echipele care întârzie pot fi descalificate.
                </li>
                <li>
                  <strong>Liderii echipei:</strong> Liderii echipei primesc acces la grupă/grupe.
                </li>
                <li>
                  <strong>Nivel minim:</strong> Level-ul fiecărui jucător trebuie să fie 40+ pentru a participa la turneu.
                </li>
              </ul>

              <p className="text-orange-300 text-xs font-bold pt-2 border-t border-orange-500/20">
                ⚠️ Regulamentul poate suferi schimbări pe parcursul turneului.
              </p>
            </div>

            <div className="space-y-3">
              <Label htmlFor="transactionId" className="text-base text-orange-200 font-bold mb-1 block">
                Transaction ID / Confirmare Regulament
              </Label>
              <Input
                id="transactionId"
                placeholder="Ex: ACCEPT REGULAMENTUL sau codul de confirmare"
                value={formData.transactionId}
                onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                className="bg-black/40 border-orange-500/50 text-white placeholder:text-gray-500 focus:border-orange-400 focus:ring-orange-500/30 text-base py-3 rounded-xl backdrop-blur-sm transition-all"
              />
              {errors.transactionId && (
                <p className="text-red-400 text-sm mt-2 font-medium flex items-center gap-2">
                  <span>⚠️</span>
                  {errors.transactionId}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="rounded-xl bg-red-950/70 border border-red-400/60 p-4 text-red-200 text-sm font-semibold text-center">
          ⚠️ {submitError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white font-black text-lg py-4 rounded-xl transition-all duration-300 shadow-lg shadow-orange-600/50 hover:shadow-orange-600/80 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest transform hover:scale-105 active:scale-95"
      >
        {isSubmitting ? "Registering..." : "Register Your Team"}
      </button>

      <p className="text-center text-orange-200/60 text-xs">
        All fields are required. By registering, you accept our terms &amp; conditions.
      </p>
    </form>
  )
}
