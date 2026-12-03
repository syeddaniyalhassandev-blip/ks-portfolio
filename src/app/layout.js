import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import prisma from "@/lib/prisma";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  keywords: [
    "Khubaib Salman",
    "Mechatronics Engineer",
    "PEC registered engineer",
    "robotics",
    "automation",
    "embedded systems",
    "engineering portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: { icon: "/icon.png" },
};

export const viewport = { themeColor: "#0b0d14" };

export default async function RootLayout({ children }) {
  let navLinks = [];
  try {
    const sections = await prisma.portfolioSection.findMany({
      orderBy: { order: "asc" },
    });
    if (sections && sections.length > 0) {
      navLinks = sections.map((s) => ({
        name: s.navTitle,
        href: s.type === "Hero" ? "#home" : `#${s.id}`,
      }));
    }
  } catch (e) {
    console.error("Error fetching nav links from Prisma", e);
  }

  return (
    <html
      lang="en"
      className={`scroll-smooth ${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className={`font-sans antialiased selection:bg-primary/20`} suppressHydrationWarning>
        <Navbar navLinks={navLinks} />
        {children}
      </body>
    </html>
  );
}
