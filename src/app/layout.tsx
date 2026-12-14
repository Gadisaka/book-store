import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-ethiopic";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/noto-serif-ethiopic";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SaleBanner from "@/components/SaleBanner";
import { getStoreSale, usingSamples } from "@/lib/books";
import { IS_STATIC, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} · Amharic & Ethiopian books`, template: `%s · ${SITE_NAME}` },
  description: SITE_TAGLINE,
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_US", alternateLocale: ["am_ET"], ...(IS_STATIC ? {} : { images: ["/og"] }) },
  twitter: { card: "summary_large_image", ...(IS_STATIC ? {} : { images: ["/og"] }) },
};

export const viewport: Viewport = { themeColor: "#1f7d4e", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sale = await getStoreSale();
  const samples = usingSamples();
  return (
    <html lang="en">
      <body className="min-h-screen">
        {samples && (
          <div className="bg-ink text-center text-xs text-white/85">
            <p className="container-page py-2">
              {IS_STATIC
                ? "Preview of the store with sample books. Buying is turned off here."
                : "Showing sample books: no database is connected yet."}
            </p>
          </div>
        )}
        <SaleBanner sale={sale} />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
