import { useState, useRef, useEffect } from "react";
import { MapPin, Search, ChevronDown, User, Building2, Phone, AlertCircle, X, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CATEGORIES } from "@/lib/territories";
import type { Town, Area, AreaCategory } from "@shared/schema";

const CATEGORY_COLORS: Record<string, string> = {
  "TEST & INSPECTION & MONITORING": "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700",
  "Tech Inspection Upsell": "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700",
  "Repairs from Certificates": "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-700",
  "SPRINKLER REPAIRS": "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-700",
  "SPRINKLER INSTALLATIONS": "bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-700",
  "FIRE PUMPS (REPAIRS/NEW)": "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-700",
  "FIRE ALARM REPAIRS": "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700",
  "FIRE ALARM INSTALLATIONS": "bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-700",
  "Security Service & Installation": "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700",
  "VESDA (REPAIRS/NEW)": "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700",
  "INDUST. DRY CHEM/SPRAY BOOTHS": "bg-lime-100 dark:bg-lime-900/30 text-lime-800 dark:text-lime-300 border-lime-200 dark:border-lime-700",
  "KITCHEN SYSTEMS (REPAIRS/NEW)": "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-700",
  "CLEAN AGENT FIRE SUPPRESSION": "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700",
  "CO2": "bg-sky-100 dark:bg-sky-900/30 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-700",
  "Equipment Sales": "bg-violet-100 dark:bg-violet-900/30 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-700",
  "Portable Service": "bg-fuchsia-100 dark:bg-fuchsia-900/30 text-fuchsia-800 dark:text-fuchsia-300 border-fuchsia-200 dark:border-fuchsia-700",
};

type AreaWithCategories = { area: Area; categories: AreaCategory[] };

export default function Home() {
  const [townQuery, setTownQuery] = useState("");
  const [selectedTown, setSelectedTown] = useState<Town | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!selectedTown) setDebouncedQuery(townQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [townQuery, selectedTown]);

  const { data: suggestions = [] } = useQuery<Town[]>({
    queryKey: ["/api/towns", { q: debouncedQuery }],
    enabled: debouncedQuery.trim().length >= 2 && !selectedTown,
    queryFn: async () => {
      const res = await fetch(`/api/towns?q=${encodeURIComponent(debouncedQuery)}`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: areasData = [] } = useQuery<AreaWithCategories[]>({
    queryKey: ["/api/areas"],
  });

  useEffect(() => {
    setShowSuggestions(suggestions.length > 0 && !selectedTown && townQuery.trim().length >= 2);
  }, [suggestions, selectedTown, townQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        setCategoryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectTown(town: Town) {
    setSelectedTown(town);
    setTownQuery(`${town.town}, ${town.state}`);
    setShowSuggestions(false);
  }

  function handleClearTown() {
    setSelectedTown(null);
    setTownQuery("");
    setSelectedCategory("");
    setDebouncedQuery("");
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  const matchedArea = selectedTown
    ? areasData.find(a => a.area.area === selectedTown.area)
    : null;

  const salesperson = matchedArea && selectedCategory
    ? matchedArea.categories.find(c => c.category === selectedCategory)?.salesperson || "TBD"
    : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight text-foreground">AFP Territory Lookup</h1>
              <p className="text-xs text-muted-foreground leading-tight">Associated Fire Protection</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="text-xs text-muted-foreground">Updated Apr 3, 2025</Badge>
            <Link href="/admin" data-testid="link-admin">
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer px-2 py-1 rounded-md">
                <Settings className="w-3.5 h-3.5" />
                Admin
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-semibold text-foreground mb-1">Find Your Sales Representative</h2>
          <p className="text-muted-foreground text-sm">Enter a town and select a service category to find the right contact</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8 max-w-2xl mx-auto">
          <div className="flex-1 relative" ref={dropdownRef}>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search by town or city..."
                value={townQuery}
                onChange={(e) => {
                  setTownQuery(e.target.value);
                  if (selectedTown) setSelectedTown(null);
                }}
                onFocus={() => {
                  if (suggestions.length > 0 && !selectedTown) setShowSuggestions(true);
                }}
                className="w-full pl-9 pr-9 py-2.5 rounded-md border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-shadow"
                data-testid="input-town-search"
              />
              {townQuery && (
                <button
                  onClick={handleClearTown}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="button-clear-town"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showSuggestions && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-popover-border rounded-md shadow-lg overflow-hidden">
                {suggestions.map((town, i) => (
                  <button
                    key={`${town.id}-${i}`}
                    onClick={() => handleSelectTown(town)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover-elevate text-sm transition-colors"
                    data-testid={`suggestion-town-${i}`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="font-medium text-foreground">{town.town}</span>
                      <span className="text-muted-foreground">, {town.state}</span>
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">{town.county} Co.</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative sm:w-72" ref={categoryRef}>
            <button
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="w-full flex items-center gap-2 pl-3 pr-3 py-2.5 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow text-left"
              data-testid="button-category-select"
            >
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className={`flex-1 truncate ${selectedCategory ? "text-foreground" : "text-muted-foreground"}`}>
                {selectedCategory || "Select service category..."}
              </span>
              <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${categoryOpen ? "rotate-180" : ""}`} />
            </button>

            {categoryOpen && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-popover border border-popover-border rounded-md shadow-lg overflow-hidden max-h-72 overflow-y-auto">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setSelectedCategory(cat); setCategoryOpen(false); }}
                    className={`w-full text-left px-3 py-2.5 text-sm transition-colors hover-elevate ${selectedCategory === cat ? "bg-accent text-accent-foreground font-medium" : "text-foreground"}`}
                    data-testid={`option-category-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {selectedTown && selectedCategory && salesperson && (
          <div className="max-w-2xl mx-auto mb-10">
            <Card className="border-card-border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">Team {matchedArea?.area.team}</Badge>
                      <span className="text-xs text-muted-foreground">{selectedTown.area}</span>
                    </div>
                    <h3 className="text-lg font-semibold mt-1 text-foreground">{selectedTown.town}, {selectedTown.state}</h3>
                    <p className="text-sm text-muted-foreground">{selectedTown.county} County</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-md text-xs font-medium border ${CATEGORY_COLORS[selectedCategory] || "bg-muted text-muted-foreground border-border"}`}>
                    {selectedCategory}
                  </div>
                </div>

                <div className="rounded-md bg-accent/50 border border-border p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <User className="w-4 h-4 text-primary" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Assigned Salesperson</span>
                  </div>
                  {salesperson === "TBD" ? (
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-base font-semibold text-foreground">To Be Determined</p>
                        <p className="text-sm text-muted-foreground mt-0.5">Contact your manager for assistance with this area and service type.</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xl font-bold text-foreground" data-testid="text-salesperson-name">{salesperson}</p>
                      {salesperson.includes("/") && (
                        <p className="text-xs text-muted-foreground mt-1">Multiple contacts - send the lead to all listed people</p>
                      )}
                    </div>
                  )}
                </div>

                {matchedArea?.area.schedulingManager && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span>Scheduling: <span className="text-foreground font-medium">{matchedArea.area.schedulingManager}</span></span>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-4 pt-3 border-t border-border">
                  If you can't reach the listed salesperson and the customer needs immediate assistance, contact another salesperson from an adjacent team.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {selectedTown && !selectedCategory && (
          <div className="max-w-2xl mx-auto mb-10 text-center py-8 text-muted-foreground">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Now select a service category above to see the assigned salesperson</p>
          </div>
        )}

        {selectedTown && matchedArea && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">All Service Contacts for {selectedTown.area}</h3>
              <Badge variant="outline" className="text-xs">Team {matchedArea.area.team}</Badge>
            </div>
            <Card className="border-card-border">
              <div className="divide-y divide-border">
                {CATEGORIES.map((cat) => {
                  const sp = matchedArea.categories.find(c => c.category === cat)?.salesperson || "TBD";
                  const isSelected = cat === selectedCategory;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full flex items-center gap-4 px-5 py-3 text-left hover-elevate transition-colors ${isSelected ? "bg-accent" : ""}`}
                      data-testid={`row-category-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${isSelected ? "text-accent-foreground" : "text-foreground"}`}>{cat}</p>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        {sp === "TBD" || !sp ? (
                          <span className="text-xs text-muted-foreground italic">TBD</span>
                        ) : (
                          <span className={`text-sm font-medium ${isSelected ? "text-accent-foreground" : "text-foreground"}`}>{sp}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
            <p className="text-xs text-muted-foreground mt-3 text-center">Click any row to select that service category</p>
          </div>
        )}

        {!selectedTown && (
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-base font-medium text-foreground mb-2">Start by searching for a location</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Type a town, city, or neighborhood to find the assigned sales territory
            </p>
            <div className="text-left max-w-sm mx-auto">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Coverage includes:</p>
              <div className="flex flex-wrap gap-1.5">
                {["New Jersey", "New York City", "Long Island", "NY State", "Pennsylvania", "Utah"].map((r) => (
                  <span key={r} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md">{r}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t bg-card mt-8">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Inside Sales (Ty / Sly / Beth)</span> - covers all areas in NY/NJ
          </p>
        </div>
      </footer>
    </div>
  );
}
