import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export interface RegisterTeamPlayersResult {
  success: boolean;
  message: string;
}

export async function registerTeamPlayers(
  playerIds: string[],
  teamName: string
): Promise<RegisterTeamPlayersResult> {
  const cleanTeam = String(teamName || "").trim();
  if (!cleanTeam) {
    return {
      success: false,
      message: "TEAM NAME IS REQUIRED",
    };
  }

  const cleanIds = playerIds
    .map((id) => String(id ?? "").trim())
    .filter((id) => id.length > 0 && id !== "N/A");

  if (cleanIds.length === 0) {
    return {
      success: false,
      message: "INVALID PLAYER ID",
    };
  }

  // Verifică formatul numeric și duplicatele în aceeași echipă
  const seen = new Set<string>();
  for (const id of cleanIds) {
    if (!/^\d+$/.test(id)) {
      return {
        success: false,
        message: `INVALID PLAYER ID: ${id}`,
      };
    }
    if (seen.has(id)) {
      return {
        success: false,
        message: `DUPLICATE PLAYER ID IN FORM: ${id}`,
      };
    }
    seen.add(id);
  }

  const insertedIds: string[] = [];

  for (const id of cleanIds) {
    const { error } = await supabaseAdmin
      .from("tournament_players")
      .insert({
        player_id: id,
        team_name: cleanTeam,
      });

    if (error) {
      // Șterge UID-urile deja inserate în această cerere dacă unul eșuează
      if (insertedIds.length > 0) {
        await supabaseAdmin
          .from("tournament_players")
          .delete()
          .in("player_id", insertedIds);
      }

      if (error.code === "23505") {
        return {
          success: false,
          message: `THIS PLAYER ID IS ALREADY REGISTERED! (${id})`,
        };
      }

      console.error("Supabase insert error:", error);
      return {
        success: false,
        message: "REGISTRATION ERROR",
      };
    }

    insertedIds.push(id);
  }

  return {
    success: true,
    message: "PLAYER SUCCESSFULLY REGISTERED",
  };
}
