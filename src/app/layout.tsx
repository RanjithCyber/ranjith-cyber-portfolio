import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ranjith A | Cyber Cinema — Cybersecurity & Security Engineering Portfolio",
  description:
    "Interactive 3D streaming cybersecurity portfolio of Ranjith A — B.Tech CSE (Cyber Security), Zero-Trust DLP, AI MDR/SOAR, Offensive CTFs, Threat Intelligence, GRC & Certifications.",
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();
  const headerList = await headers();
  const nonce = headerList.get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      data-csp-nonce={nonce ? "active" : "none"}
      className="dark min-h-full antialiased"
    >
      <body className="min-h-full bg-[#070709] text-[#f5f7fa] font-sans selection:bg-[#E50914] selection:text-white">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
