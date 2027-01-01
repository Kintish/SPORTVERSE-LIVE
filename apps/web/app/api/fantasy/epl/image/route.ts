import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const size = request.nextUrl.searchParams.get("size") === "250x250" ? "250x250" : "110x140";
  if (!code || !/^\d+$/.test(code)) {
    return NextResponse.json({ error: "Invalid player photo code" }, { status: 400 });
  }

  const upstream = await fetch(
    `https://resources.premierleague.com/premierleague/photos/players/${size}/p${code}.png`,
    { next: { revalidate: 86400 } }
  );
  if (!upstream.ok) {
    return NextResponse.json({ error: "Player photo unavailable" }, { status: 502 });
  }
  return new NextResponse(await upstream.arrayBuffer(), {
    headers: {
      "content-type": upstream.headers.get("content-type") || "image/png",
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800"
    }
  });
}
