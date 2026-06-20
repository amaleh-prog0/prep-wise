import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PrepWise AI – Smart Study Planner",
  description: "AI-powered personalized study schedule generator",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${syne.variable} ${dmSans.variable} bg-gray-950 text-white min-h-screen font-sans`}
      >
        <nav className="border-b border-gray-800/60 px-6 py-4 flex items-center justify-between backdrop-blur-sm sticky top-0 z-10 bg-gray-950/80">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span className="font-display text-xl font-bold text-purple-400 tracking-tight">
              PrepWise AI
            </span>
          </div>
          
            <a href="/plans"
            className="text-sm text-gray-400 hover:text-purple-400 transition-colors font-medium"
          >
            My Plans →
          </a>
        </nav>
        <main className="max-w-3xl mx-auto px-4 py-10">{children}</main>
      </body>
    </html>
  );
} 