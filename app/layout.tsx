import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Contract Analyzer",
  description: "AI-powered contract analysis — understand any legal document in seconds",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen bg-gray-50 text-gray-900 overflow-x-hidden`}
      >
        <main className="flex-1">{children}</main>
        <footer className="sticky bottom-0 bg-amber-50 border-t border-amber-200 px-4 py-2 text-xs text-amber-800 text-center z-10">
          This tool provides AI-generated analysis for informational purposes only.
          It is not legal advice. Consult a qualified attorney for legal matters.
        </footer>
      </body>
    </html>
  );
}
