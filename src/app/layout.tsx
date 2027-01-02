import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-ethiopic";
import "./globals.css";
import Header, { TabBar } from "@/components/Header";
import Footer from "@/components/Footer";
import HelpChat from "@/components/HelpChat";
import SaleBanner from "@/components/SaleBanner";
import Tracker from "@/components/Tracker";
import { getStoreSale, usingSamples } from "@/lib/books";
import { IS_STATIC, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} · Amharic & Ethiopian books`, template: `%s · ${SITE_NAME}` },
  description: SITE_TAGLINE,
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_US", alternateLocale: ["am_ET"], ...(IS_STATIC ? {} : { images: ["/og"] }) },
  twitter: { card: "summary_large_image", ...(IS_STATIC ? {} : { images: ["/og"] }) },
};

export const viewport: Viewport = { themeColor: "#f5f5f7", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sale = await getStoreSale();
  const samples = usingSamples();
  return (
    <html lang="en">
      <body className="min-h-screen">
        {samples && (
          <p className="bg-muted py-1.5 text-center text-xs text-ink-soft">
            {IS_STATIC ? "Preview with sample books. Buying is off." : "Sample books. No database is connected."}
          </p>
        )}
        <SaleBanner sale={sale} />
        <Header />
        <main>{children}</main>
        <Footer />
        <TabBar />
        {!samples && <HelpChat />}
        {!samples && <Tracker />}
      </body>
    </html>
  );
}
