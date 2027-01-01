import { NextRequest, NextResponse } from "next/server";

const leagues: Record<string, string> = {
  epl: "eng.1",
  laliga: "esp.1",
  seriea: "ita.1",
  bundesliga: "ger.1",
  ligue1: "fra.1",
  uefa: "uefa.champions"
};

export async function GET(request: NextRequest) {
  const competition = request.nextUrl.searchParams.get("league") || "epl";
  const teamId = request.nextUrl.searchParams.get("team");
  const slug = leagues[competition];
  if (!slug) return NextResponse.json({ error: "Unknown competition" }, { status: 400 });

  try {
    if (teamId) {
      const [teamResponse, scheduleResponse] = await Promise.all([
        fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams/${teamId}`, { next: { revalidate: 900 } }),
        fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams/${teamId}/schedule`, { next: { revalidate: 300 } })
      ]);
      if (!teamResponse.ok) throw new Error(`Team provider returned ${teamResponse.status}`);
      const teamData = await teamResponse.json();
      const scheduleData = scheduleResponse.ok ? await scheduleResponse.json() : null;
      const team = teamData.team || teamData;
      const events = scheduleData?.events || scheduleData?.content?.schedule?.events || [];
      return NextResponse.json({
        team: {
          id: team.id,
          name: team.displayName || team.name,
          shortName: team.shortDisplayName || team.shortName,
          abbreviation: team.abbreviation,
          badge: team.logos?.find((logo: any) => logo.rel?.includes("default"))?.href || team.logos?.[0]?.href || null,
          color: team.color ? `#${team.color}` : null,
          altColor: team.alternateColor ? `#${team.alternateColor}` : null,
          location: team.location || null,
          nickname: team.nickname || null,
          venue: team.venue ? {
            name: team.venue.fullName || team.venue.name || null,
            city: team.venue.address?.city || null,
            capacity: team.venue.capacity || null
          } : null,
          links: (team.links || []).map((link: any) => ({ text: link.text, href: link.href }))
        },
        upcoming: events
          .filter((event: any) => event.status?.type?.completed === false)
          .slice(0, 5)
          .map((event: any) => ({
            id: event.id,
            name: event.name,
            date: event.date,
            status: event.status?.type?.detail || event.status?.type?.description || "",
            competitors: (event.competitions?.[0]?.competitors || []).map((competitor: any) => ({
              team: competitor.team?.displayName,
              abbreviation: competitor.team?.abbreviation,
              score: competitor.score?.displayValue ?? competitor.score ?? null,
              homeAway: competitor.homeAway
            }))
          })),
        updatedAt: new Date().toISOString(),
        source: "ESPN team directory"
      });
    }

    const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams`, { next: { revalidate: 86400 } });
    if (!response.ok) throw new Error(`Team provider returned ${response.status}`);
    const data = await response.json();
    const teams = (data.sports?.[0]?.leagues?.[0]?.teams || []).map((entry: any) => {
      const team = entry.team || entry;
      return {
        id: team.id,
        name: team.displayName || team.name,
        shortName: team.shortDisplayName || team.shortName || team.displayName,
        abbreviation: team.abbreviation,
        badge: team.logos?.find((logo: any) => logo.rel?.includes("default"))?.href || team.logos?.[0]?.href || null,
        color: team.color ? `#${team.color}` : null,
        altColor: team.alternateColor ? `#${team.alternateColor}` : null
      };
    });
    return NextResponse.json({ competition, teams, updatedAt: new Date().toISOString(), source: "ESPN team directory" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Team provider unavailable" }, { status: 502 });
  }
}
