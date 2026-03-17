import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://stayhub.vn"),
  title: {
    default: "StayHub - Find Your Perfect Stay",
    template: "%s | StayHub",
  },
  description:
    "Discover extraordinary places to stay around the world. Book hotels, apartments, and unique accommodations with StayHub.",
  keywords: [
    "hotel booking",
    "motel booking",
    "homestay",
    "apartment rental",
    "vietnam accommodation",
    "stayhub",
  ],
  openGraph: {
    title: "StayHub - Find Your Perfect Stay",
    description:
      "Discover extraordinary places to stay around the world. Book hotels, apartments, and unique accommodations with StayHub.",
    siteName: "StayHub",
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StayHub - Find Your Perfect Stay",
    description:
      "Discover extraordinary places to stay around the world. Book hotels, apartments, and unique accommodations with StayHub.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
