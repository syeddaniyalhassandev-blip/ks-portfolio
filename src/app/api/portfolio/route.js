import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { sanitizeSections } from '@/lib/sanitize';
import prisma from '@/lib/prisma';
import { kv } from '@vercel/kv';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // 1. Try to fetch from Prisma (Ordered by 'order' field)
    let sections = await prisma.portfolioSection.findMany({
      orderBy: { order: 'asc' }
    });

    // 2. Migration/Seeding Logic: If Prisma is empty, try to seed from KV or Local File
    if (sections.length === 0) {
        let initialData = null;

        // Try KV first
        try {
            initialData = await kv.get('portfolio_data');
        } catch (kvErr) {
            console.error("KV fetch failed during migration", kvErr);
        }

        // Try Local File second
        if (!initialData) {
            try {
                const dataFile = path.join(process.cwd(), 'src', 'data', 'portfolio.json');
                if (fs.existsSync(dataFile)) {
                    const fileContents = fs.readFileSync(dataFile, 'utf8');
                    initialData = JSON.parse(fileContents);
                }
            } catch (fileErr) {
                console.error("Local file fetch failed during migration", fileErr);
            }
        }

        // Seed Prisma if data was found
        if (initialData && initialData.sections) {
            const seedPromises = initialData.sections.map((section, index) => 
                prisma.portfolioSection.create({
                    data: {
                        id: section.id || `section_${index}`,
                        type: section.type,
                        navTitle: section.navTitle,
                        data: section.data,
                        order: index
                    }
                })
            );
            await Promise.all(seedPromises);
            
            // Re-fetch now that it's seeded
            sections = await prisma.portfolioSection.findMany({
                orderBy: { order: 'asc' }
            });
            console.log("Prisma DB seeded successfully");
        }
    }

    return NextResponse.json({ sections });
  } catch (error) {
    console.error("Error fetching portfolio from Prisma", error);
    return NextResponse.json({ error: "Failed to load portfolio data" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    // 1. Check auth
    const cookieStore = await cookies();
    if (!isAdmin(cookieStore)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Read and validate new data (Expects { sections: [...] })
    const body = await request.json();
    const newSections = Array.isArray(body.sections) ? sanitizeSections(body.sections) : body.sections;

    if (!Array.isArray(newSections) || newSections.length === 0) {
      return NextResponse.json(
        { error: "Refusing to save: 'sections' must be a non-empty array" },
        { status: 400 }
      );
    }

    const ids = new Set();
    for (const section of newSections) {
      if (!section?.id || !section.type || !section.navTitle) {
        return NextResponse.json(
          { error: "Every section needs an id, type and navTitle" },
          { status: 400 }
        );
      }
      if (ids.has(section.id)) {
        return NextResponse.json({ error: `Duplicate section id: ${section.id}` }, { status: 400 });
      }
      ids.add(section.id);
    }

    // 3. Update Database
    // Upsert the new sections first, then remove only the ones that no longer exist.
    // The old delete-everything-then-recreate approach left the site empty if it failed halfway.
    // (No explicit transaction: some cloud DBs have trouble starting them within time limits.)
    await Promise.all(
      newSections.map((section, index) => {
        const fields = {
          type: section.type,
          navTitle: section.navTitle,
          data: JSON.parse(JSON.stringify(section.data ?? {})), // Ensure it's a clean JSON object
          order: index,
        };
        return prisma.portfolioSection.upsert({
          where: { id: section.id },
          create: { id: section.id, ...fields },
          update: fields,
        });
      })
    );
    await prisma.portfolioSection.deleteMany({ where: { id: { notIn: [...ids] } } });

    // 4. Revalidate public site so order change is visible immediately
    revalidatePath('/');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("CRITICAL ERROR: Failed to write portfolio to Prisma", error);
    return NextResponse.json({ error: "Failed to save data", details: error.message }, { status: 500 });
  }
}
