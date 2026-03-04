import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const areas = pgTable("areas", {
  id: serial("id").primaryKey(),
  team: integer("team").notNull(),
  area: text("area").notNull().unique(),
  schedulingManager: text("scheduling_manager").default(""),
});

export const insertAreaSchema = createInsertSchema(areas).omit({ id: true });
export type InsertArea = z.infer<typeof insertAreaSchema>;
export type Area = typeof areas.$inferSelect;

export const areaCategories = pgTable("area_categories", {
  id: serial("id").primaryKey(),
  areaId: integer("area_id").notNull(),
  category: text("category").notNull(),
  salesperson: text("salesperson").notNull().default("TBD"),
});

export const insertAreaCategorySchema = createInsertSchema(areaCategories).omit({ id: true });
export type InsertAreaCategory = z.infer<typeof insertAreaCategorySchema>;
export type AreaCategory = typeof areaCategories.$inferSelect;

export const towns = pgTable("towns", {
  id: serial("id").primaryKey(),
  town: text("town").notNull(),
  state: text("state").notNull(),
  county: text("county").notNull(),
  area: text("area").notNull(),
});

export const insertTownSchema = createInsertSchema(towns).omit({ id: true });
export type InsertTown = z.infer<typeof insertTownSchema>;
export type Town = typeof towns.$inferSelect;
