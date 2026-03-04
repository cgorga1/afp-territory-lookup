import { type User, type InsertUser, type Area, type InsertArea, type AreaCategory, type InsertAreaCategory, type Town, type InsertTown, areas, areaCategories, towns, users } from "@shared/schema";
import { db } from "./db";
import { eq, ilike, or, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAllAreas(): Promise<Area[]>;
  getArea(id: number): Promise<Area | undefined>;
  getAreaByName(name: string): Promise<Area | undefined>;
  createArea(area: InsertArea): Promise<Area>;
  updateArea(id: number, area: Partial<InsertArea>): Promise<Area | undefined>;
  deleteArea(id: number): Promise<boolean>;

  getCategoriesForArea(areaId: number): Promise<AreaCategory[]>;
  upsertAreaCategory(data: InsertAreaCategory): Promise<AreaCategory>;
  deleteAreaCategory(id: number): Promise<boolean>;

  getAllTowns(): Promise<Town[]>;
  searchTowns(query: string): Promise<Town[]>;
  getTown(id: number): Promise<Town | undefined>;
  createTown(town: InsertTown): Promise<Town>;
  updateTown(id: number, town: Partial<InsertTown>): Promise<Town | undefined>;
  deleteTown(id: number): Promise<boolean>;

  getAreasWithCategories(): Promise<{ area: Area; categories: AreaCategory[] }[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getAllAreas(): Promise<Area[]> {
    return db.select().from(areas).orderBy(areas.team, areas.area);
  }

  async getArea(id: number): Promise<Area | undefined> {
    const [area] = await db.select().from(areas).where(eq(areas.id, id));
    return area;
  }

  async getAreaByName(name: string): Promise<Area | undefined> {
    const [area] = await db.select().from(areas).where(eq(areas.area, name));
    return area;
  }

  async createArea(area: InsertArea): Promise<Area> {
    const [created] = await db.insert(areas).values(area).returning();
    return created;
  }

  async updateArea(id: number, data: Partial<InsertArea>): Promise<Area | undefined> {
    const [updated] = await db.update(areas).set(data).where(eq(areas.id, id)).returning();
    return updated;
  }

  async deleteArea(id: number): Promise<boolean> {
    await db.delete(areaCategories).where(eq(areaCategories.areaId, id));
    const result = await db.delete(areas).where(eq(areas.id, id)).returning();
    return result.length > 0;
  }

  async getCategoriesForArea(areaId: number): Promise<AreaCategory[]> {
    return db.select().from(areaCategories).where(eq(areaCategories.areaId, areaId));
  }

  async upsertAreaCategory(data: InsertAreaCategory): Promise<AreaCategory> {
    const existing = await db.select().from(areaCategories)
      .where(sql`${areaCategories.areaId} = ${data.areaId} AND ${areaCategories.category} = ${data.category}`);

    if (existing.length > 0) {
      const [updated] = await db.update(areaCategories)
        .set({ salesperson: data.salesperson })
        .where(eq(areaCategories.id, existing[0].id))
        .returning();
      return updated;
    }

    const [created] = await db.insert(areaCategories).values(data).returning();
    return created;
  }

  async deleteAreaCategory(id: number): Promise<boolean> {
    const result = await db.delete(areaCategories).where(eq(areaCategories.id, id)).returning();
    return result.length > 0;
  }

  async getAllTowns(): Promise<Town[]> {
    return db.select().from(towns).orderBy(towns.state, towns.town);
  }

  async searchTowns(query: string): Promise<Town[]> {
    const pattern = `%${query}%`;
    return db.select().from(towns)
      .where(or(ilike(towns.town, pattern), ilike(towns.county, pattern)))
      .orderBy(towns.state, towns.town)
      .limit(15);
  }

  async getTown(id: number): Promise<Town | undefined> {
    const [town] = await db.select().from(towns).where(eq(towns.id, id));
    return town;
  }

  async createTown(town: InsertTown): Promise<Town> {
    const [created] = await db.insert(towns).values(town).returning();
    return created;
  }

  async updateTown(id: number, data: Partial<InsertTown>): Promise<Town | undefined> {
    const [updated] = await db.update(towns).set(data).where(eq(towns.id, id)).returning();
    return updated;
  }

  async deleteTown(id: number): Promise<boolean> {
    const result = await db.delete(towns).where(eq(towns.id, id)).returning();
    return result.length > 0;
  }

  async getAreasWithCategories(): Promise<{ area: Area; categories: AreaCategory[] }[]> {
    const allAreas = await this.getAllAreas();
    const allCategories = await db.select().from(areaCategories);

    return allAreas.map(area => ({
      area,
      categories: allCategories.filter(c => c.areaId === area.id),
    }));
  }
}

export const storage = new DatabaseStorage();
