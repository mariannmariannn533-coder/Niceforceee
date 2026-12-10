import { NextRequest, NextResponse } from "next/server";
import { update } from "@/lib/sheetUpdater";

const DISCORD_WEBHOOK_URL =
  process.env.DISCORD_WEBHOOK_URL ||
  "https://discord.com/api/webhooks/1580256096554057969/I43sw55A6UPjF3xOQd5rJqazvOIXv52I73uI0hjewn9X6lZsXK-LWIgIoZthJpqTDW73";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function checkAndSavePlayers(playerIds: string[], teamName: string) {
  const cleanTeam = String(teamName || "").trim();
  const cleanIds = playerIds
    .map((id) => String(id ?? "").trim())
    .filter((id) => id.length > 0 && id !== "N/A");

  if (!cleanTeam) {
    return { success: false, status: 400, message: "TEAM NAME IS REQUIRED" };
  }

  if (cleanIds.length === 0) {
    return { success: false, status: 400, message: "INVALID PLAYER ID" };
  }

  const seen = new Set<string>();
  for (const id of cleanIds) {
    if (!/^\d+$/.test(id)) {
      return { success: false, status: 400, message: `INVALID PLAYER ID (${id})` };
    }
    if (seen.has(id)) {
      return {
        success: false,
        status: 400,
        message: `DUPLICATE PLAYER ID IN TEAM (${id})`,
      };
    }
    seen.add(id);
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    return { success: false, status: 500, message: "SUPABASE NOT CONFIGURED" };
  }

  const insertedIds: string[] = [];

  for (const id of cleanIds) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tournament_players`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        player_id: id,
        team_name: cleanTeam,
      }),
    });

    if (!res.ok) {
      // Șterge ID-urile deja inserate în această cerere dacă unul eșuează
      if (insertedIds.length > 0) {
        const inFilter = insertedIds.map((item) => `"${item}"`).join(",");
        await fetch(
          `${SUPABASE_URL}/rest/v1/tournament_players?player_id=in.(${inFilter})`,
          {
            method: "DELETE",
            headers: {
              apikey: SUPABASE_SERVICE_ROLE_KEY,
              Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            },
          }
        );
      }

      const errorBody = await res.json().catch(() => null);
      if (res.status === 409 || errorBody?.code === "23505") {
        return {
          success: false,
          status: 409,
          message: `THIS PLAYER ID IS ALREADY REGISTERED! (${id})`,
        };
      }

      console.error("Supabase REST error:", res.status, errorBody);
      return { success: false, status: 500, message: "REGISTRATION ERROR" };
    }

    insertedIds.push(id);
  }

  return { success: true, status: 200, message: "PLAYER SUCCESSFULLY REGISTERED" };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const now = new Date();
    const formattedTime = now.toLocaleString("ro-RO", {
      timeZone: "Europe/Bucharest",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const p1Uid = String(body.players?.[0]?.uid || "").trim();
    const p2Name = String(body.players?.[1]?.name || "N/A").trim();
    const p2Uid = String(body.players?.[1]?.uid || "").trim();
    const rawReserveUid = String(body.reserveUid || "").trim();
    const reserveUid = rawReserveUid ? rawReserveUid : "Fără rezervă";

    // 1. Verificare & salvare în Supabase înainte de Sheets și Discord
    const idsToRegister = [p1Uid, p2Uid, rawReserveUid].filter(
      (id) => id && id !== "N/A"
    );

    const protection = await checkAndSavePlayers(idsToRegister, body.teamName);
    if (!protection.success) {
      return NextResponse.json(
        {
          message: protection.message,
          success: false,
        },
        { status: protection.status }
      );
    }

    // 2. Salvare în Google Sheets
    const playersString = `P1 UID: ${p1Uid || "N/A"} | P2: ${p2Name} (UID: ${p2Uid || "N/A"}) | Rezervă UID: ${reserveUid}`;

    const res = await update([
      formattedTime,
      body.teamName,
      body.name,
      body.contact,
      body.playerType,
      body.gameType,
      playersString,
      body.transactionId,
    ]);
    console.log("Google Sheets API response:", res);

    // 3. Notificare pe Discord
    if (DISCORD_WEBHOOK_URL) {
      const embed = {
        title: "🔥 ÎNSCRIERE NOUĂ — NICEFORCEE TOURNAMENT 🏆",
        description:
          "O echipă nouă s-a înregistrat pentru **NiceForcee**! Verifică datele și ID-urile mai jos.",
        color: 0xf97316,
        fields: [
          {
            name: "🕒 Timp înscriere",
            value: `\`${formattedTime}\``,
            inline: true,
          },
          {
            name: "🛡️ Echipă",
            value: `**${body.teamName || "N/A"}**`,
            inline: true,
          },
          {
            name: "👑 Căpitan",
            value: `${body.name || "N/A"}`,
            inline: true,
          },
          {
            name: "💬 Discord",
            value: `\`${body.contact || "N/A"}\``,
            inline: true,
          },
          {
            name: "🎮 Format",
            value: `\`${(body.playerType || "duo").toUpperCase()}\``,
            inline: true,
          },
          {
            name: "🗺️ Hartă",
            value: `\`${(body.gameType || "bermuda").toUpperCase()}\``,
            inline: true,
          },
          {
            name: "🆔 Player 1 UID",
            value: `\`${p1Uid || "N/A"}\``,
            inline: true,
          },
          {
            name: "🤝 Player 2",
            value: `**${p2Name}** • UID: \`${p2Uid || "N/A"}\``,
            inline: true,
          },
          {
            name: "🔄 Rezervă UID",
            value: `\`${reserveUid}\``,
            inline: true,
          },
          {
            name: "📜 Regulament",
            value: `\`${body.transactionId || "N/A"}\``,
            inline: false,
          },
        ],
        footer: {
          text: "NiceForcee Tournament • Înregistrări Live",
        },
        timestamp: now.toISOString(),
      };

      const discordRes = await fetch(DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `🚨 **Echipă nouă înscrisă în NiceForcee!** (${formattedTime})`,
          embeds: [embed],
        }),
      });

      if (!discordRes.ok) {
        console.error(
          "Discord webhook failed:",
          discordRes.status,
          await discordRes.text()
        );
      }
    }

    return NextResponse.json(
      {
        message: "Data saved succefully !!!",
        success: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Publish route error:", error);
    return NextResponse.json(
      {
        message: "Internal server error !!!",
        success: false,
      },
      { status: 500 }
    );
  }
}
