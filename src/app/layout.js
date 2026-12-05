import {
  Geist,
  Geist_Mono,
  Inter,
  Poppins,
  Montserrat,
  Space_Grotesk,
  DM_Sans,
  Playfair_Display,
  Lora,
} from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import prisma from "@/lib/prisma";
import { SiteSettingsProvider } from "@/components/SiteSettings";
import { fontStack, normalizeSite } from "@/lib/siteSettings";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

// The fonts an admin can choose from. preload:false means a font is only downloaded when it is used.
const inter = Inter({ subsets: ["latin"], preload: false, variable: "--font-inter" });
const poppins = Poppins({
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  preload: false,
  variable: "--font-montserrat",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  preload: false,
  variable: "--font-space-grotesk",
});
const dmSans = DM_Sans({ subsets: ["latin"], preload: false, variable: "--font-dm-sans" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  preload: false,
  variable: "--font-playfair",
});
const lora = Lora({ subsets: ["latin"], preload: false, variable: "--font-lora" });
const FONT_VARS = [
  geist,
  geistMono,
  inter,
  poppins,
  montserrat,
  spaceGrotesk,
  dmSans,
  playfair,
  lora,
]
  .map((f) => f.variable)
  .join(" ");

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
  let site = normalizeSite(null);
  try {
    const sections = await prisma.portfolioSection.findMany({
      orderBy: { order: "asc" },
    });
    site = normalizeSite(sections.find((s) => s.type === "Hero")?.data?.site);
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
      className={`scroll-smooth ${FONT_VARS}`}
      style={{
        "--font-sans": fontStack(site.fonts.body),
        "--font-heading": fontStack(site.fonts.heading),
        fontSize: `${site.textScale}%`,
      }}
      suppressHydrationWarning
    >
      <body className={`font-sans antialiased selection:bg-primary/20`} suppressHydrationWarning>
        <SiteSettingsProvider site={site}>
          <Navbar navLinks={navLinks} logo={site.logo} />
          {children}
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
