import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const name = request.nextUrl.searchParams.get("name") || "";
  const size = request.nextUrl.searchParams.get("size") === "250x250" ? "250x250" : "110x140";
  if (!code || !/^\d+$/.test(code)) {
    return NextResponse.json({ error: "Invalid player photo code" }, { status: 400 });
  }

  const premierLeaguePhoto = await fetch(
    `https://resources.premierleague.com/premierleague/photos/players/${size}/p${code}.png`,
    { next: { revalidate: 86400 } }
  );
  if (premierLeaguePhoto.ok) {
    return new NextResponse(await premierLeaguePhoto.arrayBuffer(), {
      headers: {
        "content-type": premierLeaguePhoto.headers.get("content-type") || "image/png",
        "cache-control": "public, max-age=86400, stale-while-revalidate=604800"
      }
    });
  }

  if (name) {
    const wikiSearch = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(`${name} footballer`)}&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=500&format=json`,
      { next: { revalidate: 86400 } }
    );
    if (wikiSearch.ok) {
      const wikiData = await wikiSearch.json();
      const pages = wikiData.query?.pages ? Object.values(wikiData.query.pages) as any[] : [];
      const thumbnail = pages[0]?.thumbnail?.source;
      if (thumbnail) {
        const photo = await fetch(thumbnail, { next: { revalidate: 86400 } });
        if (photo.ok) {
          return new NextResponse(await photo.arrayBuffer(), {
            headers: {
              "content-type": photo.headers.get("content-type") || "image/jpeg",
              "cache-control": "public, max-age=86400, stale-while-revalidate=604800"
            }
          });
        }
      }
    }
  }

  return NextResponse.json({ error: "Player photo unavailable" }, { status: 502 });
}
