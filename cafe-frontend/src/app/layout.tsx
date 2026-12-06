import type { Metadata } from "next";
import { Kantumruy_Pro, Geist_Mono } from "next/font/google";
import "./globals.css";

const kantumruyPro = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["latin", "khmer"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cafe Management System",
  description: "Point of Sale & Management Dashboard",
};

import { Toaster } from "react-hot-toast";

import { LanguageProvider } from "@/lib/LanguageContext";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${kantumruyPro.variable} ${geistMono.variable} h-full antialiased font-sans`}
    >
      <body className="h-full flex flex-col overflow-hidden">
        <LanguageProvider>
          {children}
          <Toaster position="top-right" />
        </LanguageProvider>
      </body>
    </html>
  );
}
