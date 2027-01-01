import { NextResponse } from "next/server";

export async function GET() {
  const apkUrl = process.env.SPORTVERSE_APK_URL;
  if (!apkUrl) {
    return NextResponse.json(
      { error: "The Android APK is not available yet." },
      { status: 503 }
    );
  }
  return NextResponse.redirect(apkUrl, 307);
}
