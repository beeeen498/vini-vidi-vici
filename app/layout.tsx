import type { Metadata } from "next";
import { Playfair_Display, Mona_Sans } from "next/font/google";
import StructuredData from "@/components/global/StructuredData/StructuredData";
import Header from "@/components/global/Header/Header";
import Footer from "@/components/global/Footer/Footer";
import { hideOnLoadWithHashScript } from "@/lib/hashNavigation";
import siteConfig from "@/config/siteConfig";
import "@/styles/main.scss";

export const metadata: Metadata = {
  // turns relative links (like the preview image) into full addresses
  metadataBase: new URL(siteConfig.url),
  title: "Veni Vidi Vici",
  description: "Italian restaurant",
  icons: {
    icon: "/images/icon.ico",
  },
  // the preview image itself is app/opengraph-image.jpg (made by
  // scripts/make-preview-image.mjs); X shows it large with this card type
  twitter: { card: "summary_large_image" },
};

// Both are variable fonts: one file holds every weight, so no weight list.
// Nothing on the site is italic, so only the normal style is loaded.

// heading font
const playfair = Playfair_Display({
  variable: "--heading-font",
  subsets: ["latin"],
});

// body font
const monaSans = Mona_Sans({
  variable: "--body-font",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${monaSans.variable} ${playfair.variable}`}
    >
      <body>
        <StructuredData />
        <script
          dangerouslySetInnerHTML={{
            __html: hideOnLoadWithHashScript,
          }}
        />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
