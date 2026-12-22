import type React from "react";
import type { Metadata } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "700", "900"],
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  weight: ["300", "400", "600"],
});

export const metadata: Metadata = {
  title: "The Cozy Spoon - Ethiopian & International Restaurant",
  description:
    "Seasonal food, hand-crafted drinks, and a warm atmosphere. Experience authentic Ethiopian cuisine and international dishes in Addis Ababa.",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${openSans.variable} font-serif antialiased`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
