import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_SITE_TITLE || "Masterclass Exclusiva",
  description:
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
    "Participe da masterclass mais aguardada",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://masterclass.exemplo.com"
  ),
  openGraph: {
    title: process.env.NEXT_PUBLIC_SITE_TITLE || "Masterclass Exclusiva",
    description:
      process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
      "Participe da masterclass mais aguardada",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://masterclass.exemplo.com",
    siteName: process.env.NEXT_PUBLIC_SITE_TITLE || "Masterclass Exclusiva",
    images: [
      {
        url: process.env.NEXT_PUBLIC_SITE_OG_IMAGE || "/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: process.env.NEXT_PUBLIC_SITE_TITLE || "Masterclass Exclusiva",
    description:
      process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
      "Participe da masterclass mais aguardada",
    images: [process.env.NEXT_PUBLIC_SITE_OG_IMAGE || "/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${playfair.variable} ${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
