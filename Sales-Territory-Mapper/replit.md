# AFP Territory Lookup

A web application for Associated Fire Protection that helps route leads to the correct salesperson based on town/city and service category.

## Overview

Users type a town or city name, select from a list of service categories, and the app instantly shows the assigned salesperson for that territory. Includes an admin panel for editing salesperson assignments and town-to-area mappings.

## Features

- **Town/City Search**: Autocomplete search with coverage across NJ, NYC, Long Island, NY State, Pennsylvania, and Utah
- **Category Selection**: 16 service categories including inspections, sprinkler work, fire alarms, kitchen systems, etc.
- **Territory Lookup**: Maps towns → counties → sales areas → salespeople
- **Full Territory Table**: Click any service row to quickly switch categories for the selected location
- **Admin Panel** (`/admin`): Edit salesperson assignments per area/category, manage town-to-area mappings (add/edit/delete)

## Architecture

### Full-Stack with PostgreSQL
- **Frontend**: React + Vite + TanStack Query + wouter routing + shadcn/ui
- **Backend**: Express API with Drizzle ORM
- **Database**: PostgreSQL with 4 tables (users, areas, area_categories, towns)
- **Seeding**: Auto-seeds from static TypeScript data files on first run

### Key Files
- `shared/schema.ts` — Drizzle schema: areas, area_categories, towns, users tables
- `server/db.ts` — Database connection via Drizzle + pg Pool
- `server/storage.ts` — DatabaseStorage class implementing IStorage interface (all CRUD)
- `server/routes.ts` — API routes: /api/areas, /api/towns, /api/lookup, category upserts
- `server/seed.ts` — Seeds database from static data on first run
- `client/src/pages/Home.tsx` — Main lookup page with search, category selector, results
- `client/src/pages/Admin.tsx` — Admin panel with territory editing and town management tabs
- `client/src/lib/territories.ts` — Static territory data (used for seeding + CATEGORIES constant)
- `client/src/lib/townData.ts` — Static town data (600+ towns, used for seeding)

### API Endpoints
- `GET /api/areas` — All areas with their category/salesperson assignments
- `POST /api/areas` — Create new area
- `PATCH /api/areas/:id` — Update area
- `DELETE /api/areas/:id` — Delete area and its categories
- `PUT /api/areas/:id/categories` — Upsert salesperson for area+category
- `GET /api/towns?q=...` — Search towns (or get all without query)
- `POST /api/towns` — Create town
- `PATCH /api/towns/:id` — Update town
- `DELETE /api/towns/:id` — Delete town
- `GET /api/lookup?town=...&category=...` — Full lookup (town → area → salesperson)

### Territory Coverage
- **Team 1**: NYC, NY State, Long Island, Sussex NJ
- **Team 2**: Bergen NJ, Passaic NJ
- **Team 3**: Hudson, Morris, Essex, Warren, parts of Hunterdon/Somerset/Union NJ
- **Team 4**: Mercer, Middlesex, Monmouth, Ocean, Camden, parts of Atlantic/Burlington/Hunterdon/Somerset/Union NJ
- **Team 6**: Cape May, Cumberland, Gloucester, Salem NJ; Bucks, Chester, Montgomery, Delaware PA
- **Team 7**: Utah
- **Team 8**: Sussex NJ & Downstate NY

## Running

Workflow "Start application" runs `npm run dev` which starts the full-stack dev server (Express backend + Vite frontend).
