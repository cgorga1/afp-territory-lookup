import { db } from "./db";
import { areas, areaCategories, towns } from "@shared/schema";
import { AREA_DATA, CATEGORIES } from "../client/src/lib/territories";
import { TOWN_DATA } from "../client/src/lib/townData";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existingAreas = await db.select().from(areas);
  if (existingAreas.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database with territory data...");

  for (const areaData of AREA_DATA) {
    const [createdArea] = await db.insert(areas).values({
      team: areaData.team,
      area: areaData.area,
      schedulingManager: areaData.schedulingManager || "",
    }).returning();

    const categoryValues = CATEGORIES.map(cat => ({
      areaId: createdArea.id,
      category: cat,
      salesperson: areaData.salespeople[cat] || "TBD",
    }));

    if (categoryValues.length > 0) {
      await db.insert(areaCategories).values(categoryValues);
    }
  }

  const batchSize = 100;
  for (let i = 0; i < TOWN_DATA.length; i += batchSize) {
    const batch = TOWN_DATA.slice(i, i + batchSize).map(t => ({
      town: t.town,
      state: t.state,
      county: t.county,
      area: t.area,
    }));
    await db.insert(towns).values(batch);
  }

  console.log(`Seeded ${AREA_DATA.length} areas and ${TOWN_DATA.length} towns`);
}
