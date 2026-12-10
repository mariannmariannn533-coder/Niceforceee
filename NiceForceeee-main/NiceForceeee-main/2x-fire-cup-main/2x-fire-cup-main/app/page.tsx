"use client"

import { useEffect, useState } from "react"
import { RegistrationForm } from "@/components/registration-form"
import { SuccessMessage } from "@/components/success-message"
import { CountdownTimer } from "@/components/countdown-timer"
import {
  SantaHatIcon,
  PineTreeOrnament,
  CandyCaneIcon,
  FestiveLightsStrip,
} from "@/components/christmas-decorations"

const LEFT_EMBLEM_URL = "https://files.catbox.moe/m1jpry.png"
const DISCORD_SERVER_URL = "https://discord.gg/JcKJ4TrMnu"

// Dată fixă de închidere (11 Dec 2026, 20:52:00 +02:00) — nu se resetează pe telefon la refresh sau vizite noi
const TOURNAMENT_DEADLINE_MS = new Date("2026-12-11T20:52:00+02:00").getTime()

interface ClickBurst {
  id: number
  x: number
  y: number
}

const SNOW_SYMBOLS = ["❄", "❅", "❆", "✦", "•"]
const SNOW_ANIMATIONS = ["snowfallA", "snowfallB", "snowfallC"]

// Generator determinist cu aspect aleatoriu (fără probleme de hidratare SSR)
const SNOWFLAKES = Array.from({ length: 48 }, (_, idx) => {
  const seed1 = Math.sin(idx * 12.9898 + 78.233) * 43758.5453
  const r1 = seed1 - Math.floor(seed1)
  const seed2 = Math.sin(idx * 39.346 + 11.135) * 24634.6345
  const r2 = seed2 - Math.floor(seed2)
  const seed3 = Math.sin(idx * 73.156 + 52.235) * 61237.1234
  const r3 = seed3 - Math.floor(seed3)
  const seed4 = Math.sin(idx * 91.713 + 29.841) * 19482.5512
  const r4 = seed4 - Math.floor(seed4)

  return {
    left: `${(r1 * 97 + 1).toFixed(2)}%`,
    delay: `-${(r2 * 12).toFixed(2)}s`,
    duration: `${(6.8 + r3 * 7.2).toFixed(2)}s`,
    size: `${(9 + r4 * 14).toFixed(1)}px`,
    opacity: (0.45 + r2 * 0.5).toFixed(2),
    symbol: SNOW_SYMBOLS[idx % SNOW_SYMBOLS.length],
    animName: SNOW_ANIMATIONS[idx % SNOW_ANIMATIONS.length],
  }
})

const SPONSORS_AND_STAFF = [
  {
    name: "Erika",
    category: "Sponsor Principal",
    contribution: "Susținere premii & turneu",
    tiktokUrl: "https://www.tiktok.com/@erikaerk18",
    ornament: "🎄",
  },
  {
    name: "Madalin",
    category: "Sponsor Principal",
    contribution: "Susținere premii & turneu",
    tiktokUrl: "https://www.tiktok.com/@itsmadalin__",
    ornament: "🔴",
  },
  {
    name: "Sorin",
    category: "Sponsor Principal",
    contribution: "Susținere premii & turneu",
    tiktokUrl: "https://www.tiktok.com/@sorin_.jrs",
    ornament: "❄️",
  },
  {
    name: "Andrei",
    category: "Sponsor Principal",
    contribution: "Susținere premii & turneu",
    tiktokUrl: "https://www.tiktok.com/@andreirusu.18",
    ornament: "⭐",
  },
  {
    name: "UnSpeed",
    category: "Developer",
    contribution: "Developer site",
    tiktokUrl: "https://www.tiktok.com/@ff_scar0",
    ornament: "🎁",
  },
]

function FrostDivider({ label = "❄ 🎄 ❄" }: { label?: string }) {
  return (
    <div className="my-8 sm:my-10 flex items-center gap-4 px-2">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-sky-400/50 to-cyan-300/70" />
      <span className="px-3.5 py-1 rounded-full bg-sky-950/85 border border-sky-400/50 text-cyan-200 text-xs sm:text-sm font-bold shadow-[0_0_16px_rgba(56,189,248,0.45)]">
        {label}
      </span>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-sky-400/50 to-cyan-300/70" />
    </div>
  )
}

function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-current shrink-0"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  )
}

function DiscordIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

export default function Home() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [leftImgSrc, setLeftImgSrc] = useState(LEFT_EMBLEM_URL)
  const [clickBursts, setClickBursts] = useState<ClickBurst[]>([])
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Math.floor((TOURNAMENT_DEADLINE_MS - Date.now()) / 1000))
  )
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((TOURNAMENT_DEADLINE_MS - Date.now()) / 1000))
      setRemainingSeconds(diff)
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        updateTimer()
      }
    }

    updateTimer()
    const interval = window.setInterval(updateTimer, 1000)
    window.addEventListener("focus", updateTimer)
    document.addEventListener("visibilitychange", handleVisibilityOrFocus)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener("focus", updateTimer)
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus)
    }
  }, [])

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const id = Date.now() + Math.random()
      setClickBursts((prev) => [...prev, { id, x: e.clientX, y: e.clientY }])

      window.setTimeout(() => {
        setClickBursts((prev) => prev.filter((item) => item.id !== id))
      }, 850)
    }

    window.addEventListener("pointerdown", handlePointerDown)
    return () => window.removeEventListener("pointerdown", handlePointerDown)
  }, [])

  useEffect(() => {
    const renamePaymentToRegulament = () => {
      const section = document.querySelector(".registration-zone")
      if (!section) return
      const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT)
      let currentNode = walker.nextNode()
      while (currentNode) {
        if (currentNode.nodeValue && currentNode.nodeValue.includes("Payment Method")) {
          currentNode.nodeValue = currentNode.nodeValue.replace(/Payment Method/g, "Regulament")
        }
        currentNode = walker.nextNode()
      }
    }

    renamePaymentToRegulament()
    const observer = new MutationObserver(renamePaymentToRegulament)
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [isSubmitted])

  const hours = String(Math.floor(remainingSeconds / 3600)).padStart(2, "0")
  const minutes = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, "0")
  const seconds = String(remainingSeconds % 60).padStart(2, "0")

  const handleSubmitSuccess = () => {
    setIsSubmitted(true)
  }

  const handleLeftImgError = () => {
    if (leftImgSrc !== "/logo.jpeg") {
      setLeftImgSrc("/logo.jpeg")
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-sky-100 overflow-x-hidden relative">
      {/* Efect de lumină și scântei doar la click */}
      {clickBursts.map((burst) => (
        <div
          key={burst.id}
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
        >
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="click-flash-glow absolute inset-2 rounded-full bg-gradient-to-tr from-sky-400/75 via-cyan-200/65 to-blue-500/75 blur-md" />
            <div className="click-ring-expand absolute w-8 h-8 rounded-full border-2 border-cyan-200" />
            <div className="click-ring-secondary absolute w-5 h-5 rounded-full border border-sky-300/90" />
            <div className="click-core-pop w-4 h-4 rounded-full bg-white shadow-[0_0_22px_#ffffff,0_0_42px_#38bdf8]" />
            <span className="click-spark-1 absolute text-sm text-cyan-200 font-bold">✦</span>
            <span className="click-spark-2 absolute text-sm text-sky-200 font-bold">❄</span>
            <span className="click-spark-3 absolute text-xs text-white font-bold">✧</span>
            <span className="click-spark-4 absolute text-sm text-cyan-300 font-bold">✦</span>
            <span className="click-spark-5 absolute text-xs text-sky-100 font-bold">❅</span>
            <span className="click-spark-6 absolute text-xs text-cyan-200 font-bold">✦</span>
          </div>
        </div>
      ))}

      <style jsx global>{`
        @keyframes snowfallA {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(28px, 50vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(-20px, 110vh, 0) rotate(360deg);
          }
        }

        @keyframes snowfallB {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(45deg);
          }
          33% {
            transform: translate3d(-32px, 34vh, 0) rotate(160deg);
          }
          66% {
            transform: translate3d(24px, 68vh, 0) rotate(270deg);
          }
          100% {
            transform: translate3d(-12px, 110vh, 0) rotate(405deg);
          }
        }

        @keyframes snowfallC {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(-30deg) scale(0.85);
          }
          50% {
            transform: translate3d(-24px, 52vh, 0) rotate(150deg) scale(1.1);
          }
          100% {
            transform: translate3d(26px, 110vh, 0) rotate(330deg) scale(0.9);
          }
        }

        @keyframes titleShimmer {
          0%,
          70% {
            filter: drop-shadow(0 0 24px rgba(56, 189, 248, 0.45));
          }
          85% {
            filter: drop-shadow(0 0 42px rgba(186, 230, 253, 0.95));
          }
          100% {
            filter: drop-shadow(0 0 24px rgba(56, 189, 248, 0.45));
          }
        }

        @keyframes clickFlashGlow {
          0% {
            opacity: 0.95;
            transform: scale(0.4);
          }
          100% {
            opacity: 0;
            transform: scale(2.1);
          }
        }

        @keyframes clickRingExpand {
          0% {
            opacity: 1;
            transform: scale(0.5);
          }
          100% {
            opacity: 0;
            transform: scale(2.7);
          }
        }

        @keyframes clickCorePop {
          0% {
            opacity: 1;
            transform: scale(1.35);
          }
          100% {
            opacity: 0;
            transform: scale(0.2);
          }
        }

        @keyframes sparkUpRight {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(32px, -32px) scale(1.25) rotate(90deg);
          }
        }

        @keyframes sparkUpLeft {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(-32px, -28px) scale(1.25) rotate(-90deg);
          }
        }

        @keyframes sparkDownRight {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(30px, 30px) scale(1.15) rotate(75deg);
          }
        }

        @keyframes sparkDownLeft {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(-30px, 30px) scale(1.15) rotate(-75deg);
          }
        }

        @keyframes sparkTop {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8);
          }
          100% {
            opacity: 0;
            transform: translate(0, -38px) scale(1.2);
          }
        }

        @keyframes sparkBottom {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.8);
          }
          100% {
            opacity: 0;
            transform: translate(0, 38px) scale(1.2);
          }
        }

        .title-frost-pulse {
          animation: titleShimmer 4.5s ease-in-out infinite;
        }

        .click-flash-glow {
          animation: clickFlashGlow 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .click-ring-expand {
          animation: clickRingExpand 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .click-ring-secondary {
          animation: clickRingExpand 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.08s forwards;
        }
        .click-core-pop {
          animation: clickCorePop 0.45s ease-out forwards;
        }
        .click-spark-1 {
          animation: sparkUpRight 0.75s ease-out forwards;
        }
        .click-spark-2 {
          animation: sparkUpLeft 0.75s ease-out forwards;
        }
        .click-spark-3 {
          animation: sparkDownRight 0.75s ease-out forwards;
        }
        .click-spark-4 {
          animation: sparkDownLeft 0.75s ease-out forwards;
        }
        .click-spark-5 {
          animation: sparkTop 0.75s ease-out forwards;
        }
        .click-spark-6 {
          animation: sparkBottom 0.75s ease-out forwards;
        }

        .snowflake-item {
          position: fixed;
          top: -10vh;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          pointer-events: none;
          z-index: 40;
          color: #bae6fd;
          text-shadow: 0 0 8px rgba(56, 189, 248, 0.85);
          user-select: none;
        }

        .winter-frost-frame {
          box-shadow:
            inset 0 0 110px rgba(56, 189, 248, 0.24),
            inset 0 0 220px rgba(14, 165, 233, 0.14);
        }

        .blue-theme-zone h1,
        .blue-theme-zone h2,
        .blue-theme-zone h3,
        .blue-theme-zone h4,
        .blue-theme-zone label,
        .blue-theme-zone p,
        .blue-theme-zone span {
          color: #bae6fd;
        }
        .blue-theme-zone [class*="bg-red"],
        .blue-theme-zone [class*="bg-orange"],
        .blue-theme-zone [class*="bg-amber"],
        .blue-theme-zone [class*="bg-yellow"],
        .blue-theme-zone [class*="from-red"],
        .blue-theme-zone [class*="from-orange"],
        .blue-theme-zone [class*="from-amber"],
        .blue-theme-zone [class*="to-red"],
        .blue-theme-zone [class*="to-orange"],
        .blue-theme-zone [class*="to-amber"] {
          background-image: linear-gradient(135deg, #0284c7, #2563eb, #06b6d4) !important;
          background-color: #0284c7 !important;
          border-color: #38bdf8 !important;
        }
        .blue-theme-zone [class*="text-red"],
        .blue-theme-zone [class*="text-orange"],
        .blue-theme-zone [class*="text-amber"],
        .blue-theme-zone [class*="text-yellow"] {
          color: #7dd3fc !important;
        }
        .blue-theme-zone [class*="border-red"],
        .blue-theme-zone [class*="border-orange"],
        .blue-theme-zone [class*="border-amber"],
        .blue-theme-zone [class*="border-yellow"] {
          border-color: #38bdf8 !important;
        }
        .blue-theme-zone button[type="submit"],
        .blue-theme-zone button {
          background-image: linear-gradient(90deg, #0284c7, #2563eb) !important;
          color: #ffffff !important;
          border-color: #38bdf8 !important;
        }

        .prize-amount-glow {
          color: #ffffff !important;
          text-shadow: 0 0 12px #38bdf8, 0 0 24px #0ea5e9, 0 0 38px rgba(125, 211, 252, 0.95) !important;
        }
      `}</style>

      {/* Ramă de gheață / decor de iarnă pe tot fundalul */}
      <div className="fixed inset-0 winter-frost-frame pointer-events-none z-20" />
      <div className="fixed top-0 inset-x-0 h-24 bg-gradient-to-b from-sky-400/20 via-cyan-300/10 to-transparent pointer-events-none z-20" />
      <div className="fixed bottom-0 inset-x-0 h-32 bg-gradient-to-t from-sky-500/25 via-blue-400/10 to-transparent pointer-events-none z-20" />

      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake-item"
          style={{
            left: flake.left,
            animationName: flake.animName,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
            opacity: flake.opacity,
          }}
        >
          {flake.symbol}
        </span>
      ))}

      {/* Imaginea din stânga sus: urmărește scroll-ul și se micșorează frumos pe mobil + la scroll */}
      <div className="fixed left-3 top-3 sm:left-4 sm:top-4 z-50 pointer-events-none">
        <img
          src={leftImgSrc}
          onError={handleLeftImgError}
          alt="Icy NFR Emblem"
          className={`object-contain rounded-xl transition-all duration-300 drop-shadow-[0_0_18px_rgba(56,189,248,0.85)] ${
            isScrolled
              ? "w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16"
              : "w-12 h-12 sm:w-20 sm:h-20 md:w-24 md:h-24"
          }`}
        />
      </div>

      {/* Buton Discord în dreapta sus */}
      <div className="fixed right-3 top-3 sm:right-4 sm:top-4 z-50">
        <a
          href={DISCORD_SERVER_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Intră pe serverul de Discord"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 text-white font-extrabold text-[11px] sm:text-sm tracking-wider uppercase border border-cyan-300/80 shadow-[0_0_22px_rgba(56,189,248,0.65)] transition-all"
        >
          <DiscordIcon />
          <span>Discord 🎄</span>
        </a>
      </div>

      {/* Lumini ambientale de iarnă */}
      <div className="fixed inset-0 opacity-50 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-500/35 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-1/3 right-1/3 w-96 h-96 bg-cyan-500/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      {/* Grilă de gheață */}
      <div className="fixed inset-0 opacity-15 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(125,211,252,0.22) 1px, transparent 1px), linear-gradient(rgba(125,211,252,0.22) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        ></div>
      </div>

      {/* Hero Section */}
      <section className="blue-theme-zone relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:py-14">
        <div className="relative z-10 w-full max-w-5xl mx-auto">
          <div className="flex flex-col items-center gap-3 mb-8 sm:mb-10">
            <div className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-sky-950/80 border border-sky-400/60 backdrop-blur-xl shadow-lg shadow-sky-600/25 text-center">
              <PineTreeOrnament className="w-5 h-5 shrink-0" />
              <span className="text-sky-200 text-xs sm:text-lg font-extrabold tracking-wider sm:tracking-widest uppercase">
                ❄️ Niceforcee Tournament • Winter &amp; Christmas Edition 🎄
              </span>
              <CandyCaneIcon className="w-5 h-5 shrink-0" />
            </div>

            <a
              href={DISCORD_SERVER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 rounded-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold tracking-wider uppercase border border-sky-300/70 shadow-lg shadow-sky-600/30 transition-all"
            >
              <DiscordIcon />
              <span>Intră pe Serverul de Discord 🎁</span>
            </a>
          </div>

          <div className="text-center space-y-4 sm:space-y-6 mb-10 sm:mb-14">
            <div className="relative inline-flex items-center justify-center title-frost-pulse">
              <SantaHatIcon className="w-14 h-14 sm:w-20 sm:h-20 -top-7 -right-8 sm:-top-10 sm:-right-12 rotate-12 absolute pointer-events-none z-20" />
              <h1
                className="text-5xl sm:text-8xl lg:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-sky-200 via-sky-400 to-blue-500 drop-shadow-2xl break-words"
                style={{
                  textShadow: "0 0 40px rgba(56, 189, 248, 0.55)",
                  letterSpacing: "0.04em",
                }}
              >
                NiceForcee
              </h1>
            </div>

            <div className="space-y-2 sm:space-y-3">
              <p className="inline-flex flex-wrap items-center justify-center gap-2 text-xl sm:text-4xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-sky-200 to-cyan-300 font-extrabold tracking-wide">
                <span>🎄</span>
                <span>Turneu Free Fire Romanesc</span>
                <span>🎅</span>
              </p>
              <p className="text-sm sm:text-xl lg:text-2xl text-sky-300 font-semibold tracking-wider uppercase">
                ❄️ Tournament Free Fire • Ediția de Crăciun 🎁
              </p>
            </div>
          </div>

          {/* Countdown sincronizat pe orice telefon + luminițe de Crăciun */}
          <div className="px-1 sm:px-4">
            <div className="relative bg-sky-950/75 border border-sky-400/50 border-t-2 border-t-cyan-300/80 rounded-2xl backdrop-blur-xl p-4 sm:p-8 shadow-2xl shadow-sky-600/25 text-center overflow-hidden">
              <FestiveLightsStrip />
              <p className="mt-3 text-sky-200 font-extrabold text-sm sm:text-2xl tracking-wider uppercase mb-2">
                🎄 Registration Closes In • Cronometru Sincronizat ❄️
              </p>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-6 max-w-2xl mx-auto my-4 sm:my-5">
                <div className="relative rounded-xl bg-gradient-to-b from-sky-600/60 to-blue-800/70 border border-sky-300/60 p-3 sm:p-6 shadow-lg shadow-sky-500/20 tabular-nums">
                  <span className="text-xs sm:text-sm block mb-1">🎅 Hours</span>
                  <p className="text-2xl sm:text-5xl font-black text-white">{hours}</p>
                </div>
                <div className="relative rounded-xl bg-gradient-to-b from-sky-600/60 to-blue-800/70 border border-sky-300/60 p-3 sm:p-6 shadow-lg shadow-sky-500/20 tabular-nums">
                  <span className="text-xs sm:text-sm block mb-1">🎄 Minutes</span>
                  <p className="text-2xl sm:text-5xl font-black text-white">{minutes}</p>
                </div>
                <div className="relative rounded-xl bg-gradient-to-b from-sky-600/60 to-blue-800/70 border border-sky-300/60 p-3 sm:p-6 shadow-lg shadow-sky-500/20 tabular-nums">
                  <span className="text-xs sm:text-sm block mb-1">🎁 Seconds</span>
                  <p className="text-2xl sm:text-5xl font-black text-white">{seconds}</p>
                </div>
              </div>
              <div className="hidden">
                <CountdownTimer />
              </div>
            </div>
          </div>

          <FrostDivider label="🎄 PREMII DE CRĂCIUN 🎁" />

          {/* Prize Pool Breakdown — doar 100 / 50 / 20 strălucesc */}
          <div className="px-1 sm:px-4">
            <div className="bg-sky-950/70 border border-sky-400/40 border-t-2 border-t-cyan-300/80 rounded-2xl p-4 sm:p-8 backdrop-blur-md shadow-xl">
              <p className="text-center text-sky-200 font-extrabold text-lg sm:text-3xl mb-4 sm:mb-6">
                🏆 🎄 NiceForcee — Premii 🎁
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 text-center">
                <div className="rounded-xl bg-sky-900/50 border border-sky-400/40 p-4 sm:p-5">
                  <p className="text-xs sm:text-sm uppercase tracking-widest text-sky-300 font-bold">👑 🎄 Locul 1</p>
                  <p className="prize-amount-glow text-2xl sm:text-4xl font-black mt-1">100 EUR</p>
                </div>
                <div className="rounded-xl bg-sky-900/50 border border-sky-400/40 p-4 sm:p-5">
                  <p className="text-xs sm:text-sm uppercase tracking-widest text-sky-300 font-bold">🥈 ❄️ Locul 2</p>
                  <p className="prize-amount-glow text-2xl sm:text-4xl font-black mt-1">50 EUR</p>
                </div>
                <div className="rounded-xl bg-sky-900/50 border border-sky-400/40 p-4 sm:p-5">
                  <p className="text-xs sm:text-sm uppercase tracking-widest text-sky-300 font-bold">💎 🎁 Locul 3</p>
                  <p className="prize-amount-glow text-2xl sm:text-4xl font-black mt-1">20 EUR</p>
                  <p className="prize-amount-glow text-xs sm:text-sm font-bold mt-1">= 4000 DMD Gift ✨</p>
                </div>
              </div>
            </div>
          </div>

          <FrostDivider label="🎅 ECHIPĂ & SPONSOR 🎄" />

          {/* Sponsors & Staff Table */}
          <div className="px-1 sm:px-4">
            <div className="relative bg-sky-950/75 border border-sky-400/50 border-t-2 border-t-cyan-300/80 rounded-2xl p-4 sm:p-8 backdrop-blur-xl shadow-xl shadow-sky-600/20">
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-center text-sky-200 font-extrabold text-lg sm:text-3xl mb-4 sm:mb-6">
                <PineTreeOrnament className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                <span>❄️ Sponsori &amp; Echipă — NiceForcee 🎄</span>
                <CandyCaneIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
              </div>

              <div className="overflow-x-auto rounded-xl border border-sky-400/40">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-sky-900/80 border-b border-sky-400/40 text-sky-200 text-[11px] sm:text-sm uppercase tracking-wider">
                      <th className="py-3 px-3 sm:py-3.5 sm:px-4 font-extrabold">🎄 Nume</th>
                      <th className="py-3 px-3 sm:py-3.5 sm:px-4 font-extrabold">❄️ Categorie</th>
                      <th className="py-3 px-3 sm:py-3.5 sm:px-4 font-extrabold">🎁 Contribuție</th>
                      <th className="py-3 px-3 sm:py-3.5 sm:px-4 font-extrabold">✨ TikTok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-400/25 text-xs sm:text-base">
                    {SPONSORS_AND_STAFF.map((item, idx) => (
                      <tr key={idx} className="bg-sky-950/50 hover:bg-sky-900/40 transition-colors">
                        <td className="py-3 px-3 sm:py-3.5 sm:px-4 font-bold text-white whitespace-nowrap">
                          <span className="mr-2">{item.ornament}</span>
                          {item.name}
                        </td>
                        <td className="py-3 px-3 sm:py-3.5 sm:px-4 text-sky-200 font-semibold whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-3 px-3 sm:py-3.5 sm:px-4 text-cyan-200">
                          {item.contribution} <span className="ml-1">🎄</span>
                        </td>
                        <td className="py-3 px-3 sm:py-3.5 sm:px-4">
                          <a
                            href={item.tiktokUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`TikTok ${item.name}`}
                            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white border border-sky-300/60 shadow-md transition-all"
                          >
                            <TikTokIcon />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4">
                <FestiveLightsStrip />
              </div>
            </div>
          </div>

          <FrostDivider label="✦ 🎄 ÎNSCRIERI 🎁 ✦" />
        </div>

        <div className="registration-zone relative z-10 w-full max-w-5xl px-1 sm:px-4">
          <div className="rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-sky-950/75 border border-sky-400/40 border-t-2 border-t-cyan-300/80 p-4 sm:p-12 lg:p-14 shadow-2xl shadow-sky-600/25 transition-all duration-300 text-sm sm:text-lg">
            {isSubmitted ? (
              <SuccessMessage onRegisterAnother={() => setIsSubmitted(false)} />
            ) : (
              <RegistrationForm onSubmitSuccess={handleSubmitSuccess} />
            )}
          </div>
        </div>

        <div className="relative z-10 mt-12 sm:mt-16 text-center space-y-3">
          <p className="text-sky-300/80 text-xs sm:text-base font-medium">
            🎄 © 2026 NiceForcee. All rights reserved. ❄️
          </p>
          <p className="text-sky-400/60 text-[10px] sm:text-xs tracking-widest uppercase">
            Deloper UnSpeed
          </p>
        </div>
      </section>
    </div>
  )
}
