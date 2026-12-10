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
  title: "VendeYa - Compra y vende fácilmente",
  description: "Compra y vende productos en VendeYa. Contacta directamente con los vendedores.",
  verification: {
    google: "HQp8oit52LNaT9qJtyP0Gv6Tr7z3vfslOHKgo02WqXs",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
  lang="es"
  className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
>
  <head>
    <meta
      name="google-site-verification"
      content="HQp8oit52LNaT9qJtyP0Gv6Tr7z3vfslOHKgo02WqXs"
    />
  </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
