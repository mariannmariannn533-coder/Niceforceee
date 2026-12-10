import { NextResponse } from "next/server"

const FALLBACK_WEBHOOK_URL =
  "https://discord.com/api/webhooks/1580256096554057969/I43sw55A6UPjF3xOQd5rJqazvOIXv52I73uI0hjewn9X6lZsXK-LWIgIoZthJpqTDW73"

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || FALLBACK_WEBHOOK_URL

const REGISTRATION_CLOSED = process.env.REGISTRATION_CLOSED === "true"
const REGISTRATION_DEADLINE_ISO =
  process.env.REGISTRATION_DEADLINE_ISO || "2026-12-10T20:30:00+02:00"

function isRegistrationClosedNow(): boolean {
  if (REGISTRATION_CLOSED) return true
  const deadlineMs = Date.parse(REGISTRATION_DEADLINE_ISO)
  if (Number.isNaN(deadlineMs)) return false
  return Date.now() >= deadlineMs
}

const registeredUidsInMemory = new Set<string>()

function normalizeUid(value: string): string {
  return value.trim().toLowerCase()
}

export async function POST(request: Request) {
  try {
    if (isRegistrationClosedNow()) {
      return NextResponse.json(
        { error: "Înscrierile s-au închis! Timpul a expirat și se dă startul." },
        { status: 403 }
      )
    }

    let body: Record<string, unknown>
    try {
      body = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json(
        { error: "Datele trimise nu sunt în format JSON valid." },
        { status: 400 }
      )
    }

    const code = String(body.code || "").trim().toUpperCase()
    const teamName = String(body.teamName || "").trim()
    const name = String(body.name || "").trim()
    const contact = String(body.contact || "").trim()
    const playerType = String(body.playerType || "").trim()
    const gameType = String(body.gameType || "").trim()
    const player1Name = String(body.player1Name || "").trim()
    const player1Uid = String(body.player1Uid || "").trim()
    const player2Name = String(body.player2Name || "").trim()
    const player2Uid = String(body.player2Uid || "").trim()
    const reserveUid = String(body.reserveUid || "").trim()
    const transactionId = String(body.transactionId || "").trim()

    if (!teamName || !name || !contact || !player1Uid || !player2Name || !player2Uid || !transactionId) {
      return NextResponse.json(
        { error: "Lipsesc câmpuri obligatorii." },
        { status: 400 }
      )
    }

    const p1Norm = normalizeUid(player1Uid)
    const p2Norm = normalizeUid(player2Uid)
    const resNorm = normalizeUid(reserveUid)

    if (p1Norm === p2Norm) {
      return NextResponse.json(
        { error: "Jucătorul 2 nu poate avea același ID ca Player 1!" },
        { status: 400 }
      )
    }

    if (resNorm && (resNorm === p1Norm || resNorm === p2Norm)) {
      return NextResponse.json(
        { error: "Rezerva trebuie să aibă un ID diferit de jucătorii titulari!" },
        { status: 400 }
      )
    }

    if (registeredUidsInMemory.has(p1Norm)) {
      return NextResponse.json(
        { error: "ID-ul jucătorului 1 a fost deja folosit la o înscriere!" },
        { status: 409 }
      )
    }

    if (registeredUidsInMemory.has(p2Norm)) {
      return NextResponse.json(
        { error: "ID-ul jucătorului 2 a fost deja folosit la o înscriere!" },
        { status: 409 }
      )
    }

    if (resNorm && registeredUidsInMemory.has(resNorm)) {
      return NextResponse.json(
        { error: "ID-ul de rezervă a fost deja folosit la o înscriere!" },
        { status: 409 }
      )
    }

    const modeLabel = playerType ? playerType.toUpperCase() : "SQUAD/DUO"
    const mapLabel = gameType === "bermuda" ? "Bermuda Full Map" : gameType || "Standard"

    const storedRecord = {
      code,
      teamName,
      name,
      contact,
      playerType,
      gameType,
      player1Name,
      player1Uid,
      player2Name,
      player2Uid,
      reserveUid,
      transactionId,
      createdAt: new Date().toISOString(),
    }

    const discordPayload = {
      username: "NiceForcee Turneu • Înscrieri",
      avatar_url: "https://files.catbox.moe/m1jpry.png",
      content: `CODE:${code} || \`\`\`json\n${JSON.stringify(storedRecord)}\n\`\`\``,
      embeds: [
        {
          title: `Echipă nouă înscrisă: ${teamName}`,
          color: 3447003,
          fields: [
            ...(code
              ? [
                  {
                    name: "Cod Înscriere (5 caractere)",
                    value: `\`${code}\``,
                    inline: false,
                  },
                ]
              : []),
            {
              name: "Căpitan",
              value: name,
              inline: true,
            },
            {
              name: "Discord",
              value: contact,
              inline: true,
            },
            {
              name: "Mod / Hartă",
              value: `${modeLabel} • ${mapLabel}`,
              inline: false,
            },
            {
              name: "Player 1 (Nume & ID)",
              value: `${player1Name || "N/A"} • ID: \`${player1Uid}\``,
              inline: true,
            },
            {
              name: "Player 2 (Nume & ID)",
              value: `${player2Name} • ID: \`${player2Uid}\``,
              inline: true,
            },
            {
              name: "Rezervă ID",
              value: reserveUid ? `\`${reserveUid}\`` : "Fără rezervă",
              inline: false,
            },
            {
              name: "Confirmare Regulament",
              value: transactionId,
              inline: false,
            },
          ],
          footer: {
            text: "NiceForcee Tournament",
          },
          timestamp: new Date().toISOString(),
        },
      ],
    }

    const discordRes = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(discordPayload),
    })

    if (!discordRes.ok) {
      const details = await discordRes.text()
      console.error("Discord webhook error:", discordRes.status, details)
      return NextResponse.json(
        { error: `Discord a răspuns cu eroarea ${discordRes.status}.` },
        { status: 502 }
      )
    }

    registeredUidsInMemory.add(p1Norm)
    registeredUidsInMemory.add(p2Norm)
    if (resNorm) {
      registeredUidsInMemory.add(resNorm)
    }

    return NextResponse.json({ ok: true, code })
  } catch (error) {
    console.error("Register API error:", error)
    return NextResponse.json(
      { error: "Eroare de server la trimiterea înscrierii." },
      { status: 500 }
    )
  }
}
