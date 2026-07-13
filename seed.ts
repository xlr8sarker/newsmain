import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin3211", 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@thebengalreport.com" },
    update: { name: "admin", passwordHash },
    create: {
      name: "admin",
      email: "admin@thebengalreport.com",
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  const categoryNames = [
    "National",
    "International",
    "Politics",
    "Business",
    "Technology",
    "Sports",
    "Entertainment",
    "Health",
    "Education",
    "Opinion",
  ];

  const categories = [];
  for (let i = 0; i < categoryNames.length; i++) {
    const name = categoryNames[i];
    const cat = await prisma.category.upsert({
      where: { slug: name.toLowerCase() },
      update: {},
      create: {
        name,
        slug: name.toLowerCase(),
        sortOrder: i,
        description: `Latest ${name} news and analysis from The Bengal Report.`,
      },
    });
    categories.push(cat);
  }

  const tagNames = ["Dhaka", "Election2026", "Economy", "AI", "ClimateChange"];
  const tags = [];
  for (const name of tagNames) {
    const tag = await prisma.tag.upsert({
      where: { slug: name.toLowerCase() },
      update: {},
      create: { name, slug: name.toLowerCase() },
    });
    tags.push(tag);
  }

  await prisma.setting.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  // Sample articles across a few categories
  const sampleTitles = [
    "Parliament Passes New Infrastructure Bill Amid Debate",
    "Tech Sector Sees Record Foreign Investment This Quarter",
    "National Cricket Team Prepares for Regional Championship",
    "Health Ministry Launches Nationwide Vaccination Drive",
    "Universities Adopt New Digital Learning Standards",
  ];

  for (let i = 0; i < sampleTitles.length; i++) {
    const title = sampleTitles[i];
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const category = categories[i % categories.length];

    await prisma.article.upsert({
      where: { slug },
      update: {},
      create: {
        title,
        slug,
        excerpt: `A closer look at ${title.toLowerCase()} and what it means going forward.`,
        body: `<p>${title}. This is placeholder seed content for The Bengal Report demo dataset. Replace with real reporting via the admin panel.</p><p>Additional context and analysis would appear here in a published article.</p>`,
        status: "PUBLISHED",
        isFeatured: i === 0,
        isBreaking: i === 1,
        readingTimeMin: 3,
        publishedAt: new Date(Date.now() - i * 3600 * 1000),
        authorId: superAdmin.id,
        categoryId: category.id,
        tags: { create: [{ tag: { connect: { id: tags[i % tags.length].id } } }] },
      },
    });
  }

  console.log("Seed complete. Login with admin@thebengalreport.com / admin3211");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
