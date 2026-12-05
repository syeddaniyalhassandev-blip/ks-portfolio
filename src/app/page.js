import Footer from "@/components/Footer";
import { SectionMap } from "@/components/SectionMap";
import prisma from "@/lib/prisma";
import { sanitizeSections } from "@/lib/sanitize";
import { stripHtml } from "@/lib/richText";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

export const dynamic = "force-dynamic"; // Never cache this page — always show latest data

function buildPersonJsonLd(sections) {
  const byType = (t) => sections.find((s) => s.type === t)?.data;
  const hero = byType("Hero");
  const about = byType("About");
  const contact = byType("Contact");
  const skills = byType("Skills");
  const description = about?.paragraphs?.[0] && stripHtml(about.paragraphs[0]) ? stripHtml(about.paragraphs[0]).slice(0, 300) : SITE_DESCRIPTION;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: hero?.name || SITE_NAME,
    url: SITE_URL,
    jobTitle: hero?.titles?.[0] || "Mechatronics Engineer",
    description,
    ...(contact?.linkedIn ? { sameAs: [contact.linkedIn] } : {}),
    ...(Array.isArray(skills) && skills.length
      ? { knowsAbout: skills.map((s) => s.name).filter(Boolean) }
      : {}),
  };
}

export default async function Home() {
  let sections = [];

  try {
    sections = sanitizeSections(
      await prisma.portfolioSection.findMany({
        orderBy: { order: "asc" },
      })
    );
  } catch (error) {
    console.error("Error fetching portfolio from Prisma", error);
  }

  const jsonLd = JSON.stringify(buildPersonJsonLd(sections)).replace(/</g, "\\u003c");

  return (
    <main className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      {sections.length > 0 ? (
        sections.map((section) => {
          const BlockComponent = SectionMap[section.type];
          if (!BlockComponent) return null;
          return (
            <BlockComponent
              key={section.id}
              data={section.data}
              id={section.type === "Hero" ? "home" : section.id}
            />
          );
        })
      ) : (
        <div className="h-screen flex items-center justify-center text-foreground/50 font-bold uppercase tracking-widest p-4 text-center">
          Portfolio content not found. <br /> Visit /admin to seed your database.
        </div>
      )}
      <Footer />
    </main>
  );
}
