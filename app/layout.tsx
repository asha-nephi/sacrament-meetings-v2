import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { WARD_NAME } from "@/lib/config";
import Header from "./components/Header";
import Footer from "./components/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://sacrament-meetings-v2.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${WARD_NAME} | Sacrament Meetings`,
    template: `%s | ${WARD_NAME} Sacrament Meetings`,
  },
  description: `View weekly sacrament meeting schedules, hymns, speakers, and ward business for ${WARD_NAME}.`,
  openGraph: {
    type: "website",
    siteName: `${WARD_NAME} Sacrament Meetings`,
    title: `${WARD_NAME} | Sacrament Meetings`,
    description: `View weekly sacrament meeting schedules, hymns, speakers, and ward business for ${WARD_NAME}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${WARD_NAME} | Sacrament Meetings`,
    description: `View weekly sacrament meeting schedules, hymns, speakers, and ward business for ${WARD_NAME}.`,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
