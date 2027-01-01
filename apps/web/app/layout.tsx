import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SPORTVERSE",
  description: "One world. Every sport. One community.",
  manifest: "/manifest.webmanifest",
  themeColor: "#060817",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SPORTVERSE"
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
