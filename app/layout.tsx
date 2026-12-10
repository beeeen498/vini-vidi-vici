import type { Metadata } from "next";
import { Playfair_Display, Mona_Sans } from "next/font/google";
import StructuredData from "@/components/global/StructuredData/StructuredData";
import Header from "@/components/global/Header/Header";
import Footer from "@/components/global/Footer/Footer";
import { hideOnLoadWithHashScript } from "@/lib/hashNavigation";
import "@/styles/main.scss";

export const metadata: Metadata = {
  title: "Veni Vidi Vici",
  description: "Italian restaurant",
  icons: {
    icon: "/images/icon.ico",
  },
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
