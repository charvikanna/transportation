import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

export const metadata: Metadata = {
  title: { default: "Ithaca to Airport", template: "%s | Ithaca to Airport" },
  description: "Plan the trip between Ithaca and your flight, in both directions.",
};

// The layout wraps every page, so the header and footer live here.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-ink antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
