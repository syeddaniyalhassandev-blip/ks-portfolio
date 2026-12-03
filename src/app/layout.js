import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import prisma from "@/lib/prisma";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata = {
  title: "Khubaib Salman | Mechatronics Engineer",
  description:
    "Portfolio of Engr. Khubaib Salman — Mechatronics Engineer specializing in robotics, automation, and embedded systems.",
  icons: {
    icon: "/icon.png",
  },
};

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
