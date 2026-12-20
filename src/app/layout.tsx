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
  metadataBase: new URL("https://vendeya-liart.vercel.app"),
  title: "VendeYa | Compra y vende productos en Panamá",
  description:
    "VendeYa es tu mercado en línea en Panamá. Compra y vende tecnología, ropa, accesorios, comida y mucho más. Publica gratis y contacta directamente con los vendedores.",
  applicationName: "VendeYa",
  keywords: [
    "VendeYa",
    "comprar en Panamá",
    "vender en Panamá",
    "marketplace Panamá",
    "productos en venta",
    "mercado en línea",
  ],
  openGraph: {
    title: "VendeYa | Compra y vende productos en Panamá",
    description:
      "Tu mercado, tus oportunidades. Compra y vende productos fácilmente en VendeYa.",
    url: "https://vendeya-liart.vercel.app",
    siteName: "VendeYa",
    locale: "es_PA",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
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
