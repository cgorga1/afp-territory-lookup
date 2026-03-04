import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAreaSchema, insertTownSchema } from "@shared/schema";
import { seedDatabase } from "./seed";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

  app.get("/api/areas", async (_req, res) => {
    const areasWithCategories = await storage.getAreasWithCategories();
    res.json(areasWithCategories);
  });

  app.get("/api/areas/:id", async (req, res) => {
    const area = await storage.getArea(parseInt(req.params.id));
    if (!area) return res.status(404).json({ message: "Area not found" });
    const categories = await storage.getCategoriesForArea(area.id);
    res.json({ area, categories });
  });

  app.post("/api/areas", async (req, res) => {
    const parsed = insertAreaSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const area = await storage.createArea(parsed.data);
    res.status(201).json(area);
  });

  app.patch("/api/areas/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const { team, area, schedulingManager } = req.body;
    const data: Record<string, unknown> = {};
    if (team !== undefined) data.team = Number(team);
    if (area !== undefined) data.area = String(area);
    if (schedulingManager !== undefined) data.schedulingManager = String(schedulingManager);
    if (Object.keys(data).length === 0) return res.status(400).json({ message: "No valid fields to update" });
    const updated = await storage.updateArea(id, data);
    if (!updated) return res.status(404).json({ message: "Area not found" });
    res.json(updated);
  });

  app.delete("/api/areas/:id", async (req, res) => {
    const deleted = await storage.deleteArea(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ message: "Area not found" });
    res.json({ success: true });
  });

  app.put("/api/areas/:id/categories", async (req, res) => {
    const areaId = parseInt(req.params.id);
    const { category, salesperson } = req.body;
    if (!category || !salesperson) return res.status(400).json({ message: "category and salesperson required" });
    const result = await storage.upsertAreaCategory({ areaId, category, salesperson });
    res.json(result);
  });

  app.get("/api/towns", async (req, res) => {
    const query = req.query.q as string;
    if (query && query.trim().length >= 2) {
      const results = await storage.searchTowns(query);
      res.json(results);
    } else {
      const all = await storage.getAllTowns();
      res.json(all);
    }
  });

  app.post("/api/towns", async (req, res) => {
    const parsed = insertTownSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const town = await storage.createTown(parsed.data);
    res.status(201).json(town);
  });

  app.patch("/api/towns/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const { town, state, county, area } = req.body;
    const data: Record<string, unknown> = {};
    if (town !== undefined) data.town = String(town);
    if (state !== undefined) data.state = String(state);
    if (county !== undefined) data.county = String(county);
    if (area !== undefined) data.area = String(area);
    if (Object.keys(data).length === 0) return res.status(400).json({ message: "No valid fields to update" });
    const updated = await storage.updateTown(id, data);
    if (!updated) return res.status(404).json({ message: "Town not found" });
    res.json(updated);
  });

  app.delete("/api/towns/:id", async (req, res) => {
    const deleted = await storage.deleteTown(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ message: "Town not found" });
    res.json({ success: true });
  });

  app.get("/api/lookup", async (req, res) => {
    const { town: townQuery, category } = req.query;
    if (!townQuery || !category) return res.status(400).json({ message: "town and category are required" });

    const townResults = await storage.searchTowns(townQuery as string);
    if (townResults.length === 0) return res.json({ results: [] });

    const results = [];
    for (const town of townResults) {
      const area = await storage.getAreaByName(town.area);
      if (area) {
        const categories = await storage.getCategoriesForArea(area.id);
        const match = categories.find(c => c.category === category);
        results.push({
          town,
          area,
          salesperson: match?.salesperson || "TBD",
        });
      }
    }
    res.json({ results });
  });

  return httpServer;
}
