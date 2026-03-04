import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Plus, Trash2, Save, MapPin, Building2, Users, Search, X, ChevronDown, ChevronUp, Pencil } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CATEGORIES } from "@/lib/territories";
import type { Town, Area, AreaCategory } from "@shared/schema";

type AreaWithCategories = { area: Area; categories: AreaCategory[] };
type Tab = "territories" | "towns";

export default function Admin() {
  const [activeTab, setActiveTab] = useState<Tab>("territories");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link href="/" data-testid="link-back-home">
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <ArrowLeft className="w-4 h-4" />
              Back
            </span>
          </Link>
          <div className="ml-2">
            <h1 className="text-base font-semibold leading-tight text-foreground">Admin Panel</h1>
            <p className="text-xs text-muted-foreground leading-tight">Manage territories, salespeople, and towns</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-6">
        <div className="flex gap-1 mb-6">
          <Button
            variant={activeTab === "territories" ? "default" : "secondary"}
            size="sm"
            onClick={() => setActiveTab("territories")}
            data-testid="tab-territories"
          >
            <Building2 className="w-4 h-4 mr-1" /> Territories & Salespeople
          </Button>
          <Button
            variant={activeTab === "towns" ? "default" : "secondary"}
            size="sm"
            onClick={() => setActiveTab("towns")}
            data-testid="tab-towns"
          >
            <MapPin className="w-4 h-4 mr-1" /> Towns
          </Button>
        </div>

        {activeTab === "territories" && <TerritoriesPanel />}
        {activeTab === "towns" && <TownsPanel />}
      </div>
    </div>
  );
}

function TerritoriesPanel() {
  const { toast } = useToast();
  const [expandedArea, setExpandedArea] = useState<number | null>(null);
  const [showNewArea, setShowNewArea] = useState(false);
  const [newArea, setNewArea] = useState({ team: 1, area: "", schedulingManager: "" });

  const { data: areasData = [], isLoading } = useQuery<AreaWithCategories[]>({
    queryKey: ["/api/areas"],
  });

  const createAreaMutation = useMutation({
    mutationFn: async (data: { team: number; area: string; schedulingManager: string }) => {
      const res = await apiRequest("POST", "/api/areas", data);
      return res.json();
    },
    onSuccess: (newAreaObj: Area) => {
      queryClient.invalidateQueries({ queryKey: ["/api/areas"] });
      setShowNewArea(false);
      setNewArea({ team: 1, area: "", schedulingManager: "" });
      toast({ title: "Area created", description: `${newAreaObj.area} has been added.` });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteAreaMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/areas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/areas"] });
      toast({ title: "Area deleted" });
    },
  });

  const updateAreaMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<{ team: number; area: string; schedulingManager: string }> }) => {
      const res = await apiRequest("PATCH", `/api/areas/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/areas"] });
      toast({ title: "Area updated" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ areaId, category, salesperson }: { areaId: number; category: string; salesperson: string }) => {
      const res = await apiRequest("PUT", `/api/areas/${areaId}/categories`, { category, salesperson });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/areas"] });
    },
  });

  const groupedByTeam = areasData.reduce<Record<number, AreaWithCategories[]>>((acc, item) => {
    const team = item.area.team;
    if (!acc[team]) acc[team] = [];
    acc[team].push(item);
    return acc;
  }, {});

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground text-sm">Loading territories...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Territories & Salespeople</h2>
          <p className="text-sm text-muted-foreground">Edit salesperson assignments for each area and category</p>
        </div>
        <Button size="sm" onClick={() => setShowNewArea(true)} data-testid="button-add-area">
          <Plus className="w-4 h-4 mr-1" /> Add Area
        </Button>
      </div>

      {showNewArea && (
        <Card className="border-card-border">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">New Area</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Team Number</Label>
                <Input
                  type="number"
                  value={newArea.team}
                  onChange={(e) => setNewArea({ ...newArea, team: parseInt(e.target.value) || 1 })}
                  data-testid="input-new-area-team"
                />
              </div>
              <div>
                <Label className="text-xs">Area Name</Label>
                <Input
                  value={newArea.area}
                  onChange={(e) => setNewArea({ ...newArea, area: e.target.value })}
                  placeholder="e.g. BERGEN"
                  data-testid="input-new-area-name"
                />
              </div>
              <div>
                <Label className="text-xs">Scheduling Manager</Label>
                <Input
                  value={newArea.schedulingManager}
                  onChange={(e) => setNewArea({ ...newArea, schedulingManager: e.target.value })}
                  placeholder="Optional"
                  data-testid="input-new-area-manager"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                onClick={() => createAreaMutation.mutate(newArea)}
                disabled={!newArea.area.trim() || createAreaMutation.isPending}
                data-testid="button-save-new-area"
              >
                <Save className="w-3.5 h-3.5 mr-1" /> Save
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowNewArea(false)} data-testid="button-cancel-new-area">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {Object.entries(groupedByTeam).sort(([a], [b]) => Number(a) - Number(b)).map(([team, teamAreas]) => (
        <div key={team}>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
            <Users className="w-4 h-4" /> Team {team}
          </h3>
          <div className="space-y-2">
            {teamAreas.map(({ area, categories }) => {
              const isExpanded = expandedArea === area.id;
              return (
                <Card key={area.id} className="border-card-border">
                  <div
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer hover-elevate"
                    onClick={() => setExpandedArea(isExpanded ? null : area.id)}
                    data-testid={`button-expand-area-${area.id}`}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-foreground">{area.area}</span>
                      {area.schedulingManager && (
                        <span className="ml-2 text-xs text-muted-foreground">Scheduling: {area.schedulingManager}</span>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete area "${area.area}" and all its assignments?`)) {
                          deleteAreaMutation.mutate(area.id);
                        }
                      }}
                      data-testid={`button-delete-area-${area.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>

                  {isExpanded && (
                    <CardContent className="px-4 pb-4 pt-0">
                      <AreaEditor
                        area={area}
                        categories={categories}
                        onUpdateArea={(data) => updateAreaMutation.mutate({ id: area.id, data })}
                        onUpdateCategory={(category, salesperson) =>
                          updateCategoryMutation.mutate({ areaId: area.id, category, salesperson })
                        }
                      />
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function AreaEditor({
  area,
  categories,
  onUpdateArea,
  onUpdateCategory,
}: {
  area: Area;
  categories: AreaCategory[];
  onUpdateArea: (data: Partial<{ team: number; area: string; schedulingManager: string }>) => void;
  onUpdateCategory: (category: string, salesperson: string) => void;
}) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  function startEditing(field: string, currentValue: string) {
    setEditingField(field);
    setEditValues({ ...editValues, [field]: currentValue });
  }

  function saveField(field: string) {
    const value = editValues[field]?.trim() ?? "";
    if (field === "schedulingManager") {
      onUpdateArea({ schedulingManager: value });
    } else if (field === "team") {
      onUpdateArea({ team: parseInt(value) || area.team });
    } else {
      onUpdateCategory(field, value || "TBD");
    }
    setEditingField(null);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground min-w-24">Team:</span>
          {editingField === "team" ? (
            <div className="flex gap-1 flex-1">
              <Input
                type="number"
                value={editValues["team"] ?? area.team}
                onChange={(e) => setEditValues({ ...editValues, team: e.target.value })}
                className="h-8 text-sm"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && saveField("team")}
                data-testid="input-edit-team"
              />
              <Button size="sm" variant="ghost" onClick={() => saveField("team")}><Save className="w-3 h-3" /></Button>
              <Button size="sm" variant="ghost" onClick={() => setEditingField(null)}><X className="w-3 h-3" /></Button>
            </div>
          ) : (
            <span className="text-foreground font-medium cursor-pointer" onClick={() => startEditing("team", String(area.team))} data-testid="text-area-team">{area.team}</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground min-w-24">Scheduling:</span>
          {editingField === "schedulingManager" ? (
            <div className="flex gap-1 flex-1">
              <Input
                value={editValues["schedulingManager"] ?? area.schedulingManager ?? ""}
                onChange={(e) => setEditValues({ ...editValues, schedulingManager: e.target.value })}
                className="h-8 text-sm"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && saveField("schedulingManager")}
                data-testid="input-edit-scheduling"
              />
              <Button size="sm" variant="ghost" onClick={() => saveField("schedulingManager")}><Save className="w-3 h-3" /></Button>
              <Button size="sm" variant="ghost" onClick={() => setEditingField(null)}><X className="w-3 h-3" /></Button>
            </div>
          ) : (
            <span
              className="text-foreground cursor-pointer"
              onClick={() => startEditing("schedulingManager", area.schedulingManager || "")}
              data-testid="text-area-scheduling"
            >
              {area.schedulingManager || <span className="text-muted-foreground italic">None</span>}
            </span>
          )}
        </div>
      </div>

      <div className="border rounded-md divide-y divide-border mt-2">
        <div className="grid grid-cols-2 px-3 py-2 bg-muted/50">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Category</span>
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Salesperson</span>
        </div>
        {CATEGORIES.map((cat) => {
          const match = categories.find(c => c.category === cat);
          const sp = match?.salesperson || "TBD";
          const isEditing = editingField === cat;

          return (
            <div key={cat} className="grid grid-cols-2 px-3 py-2 items-center gap-2">
              <span className="text-sm text-foreground truncate">{cat}</span>
              {isEditing ? (
                <div className="flex gap-1">
                  <Input
                    value={editValues[cat] ?? sp}
                    onChange={(e) => setEditValues({ ...editValues, [cat]: e.target.value })}
                    className="h-8 text-sm"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && saveField(cat)}
                    data-testid={`input-edit-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  />
                  <Button size="sm" variant="ghost" onClick={() => saveField(cat)}><Save className="w-3 h-3" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingField(null)}><X className="w-3 h-3" /></Button>
                </div>
              ) : (
                <div
                  className="flex items-center gap-1 cursor-pointer group"
                  onClick={() => startEditing(cat, sp)}
                  data-testid={`text-salesperson-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  <span className={`text-sm ${sp === "TBD" ? "text-muted-foreground italic" : "text-foreground"}`}>{sp}</span>
                  <Pencil className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TownsPanel() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newTown, setNewTown] = useState({ town: "", state: "NJ", county: "", area: "" });
  const [editingTown, setEditingTown] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Partial<Town>>({});

  const { data: areasData = [] } = useQuery<AreaWithCategories[]>({
    queryKey: ["/api/areas"],
  });

  const { data: allTowns = [], isLoading } = useQuery<Town[]>({
    queryKey: ["/api/towns"],
  });

  const filteredTowns = search.trim().length >= 2
    ? allTowns.filter(t =>
        t.town.toLowerCase().includes(search.toLowerCase()) ||
        t.county.toLowerCase().includes(search.toLowerCase()) ||
        t.area.toLowerCase().includes(search.toLowerCase())
      )
    : allTowns;

  const displayTowns = filteredTowns.slice(0, 50);

  const createTownMutation = useMutation({
    mutationFn: async (data: { town: string; state: string; county: string; area: string }) => {
      const res = await apiRequest("POST", "/api/towns", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/towns"] });
      setShowNew(false);
      setNewTown({ town: "", state: "NJ", county: "", area: "" });
      toast({ title: "Town added" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateTownMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Town> }) => {
      const res = await apiRequest("PATCH", `/api/towns/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/towns"] });
      setEditingTown(null);
      toast({ title: "Town updated" });
    },
  });

  const deleteTownMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/towns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/towns"] });
      toast({ title: "Town deleted" });
    },
  });

  const areaNames = areasData.map(a => a.area.area);

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground text-sm">Loading towns...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Towns</h2>
          <p className="text-sm text-muted-foreground">{allTowns.length} towns mapped to territories</p>
        </div>
        <Button size="sm" onClick={() => setShowNew(true)} data-testid="button-add-town">
          <Plus className="w-4 h-4 mr-1" /> Add Town
        </Button>
      </div>

      {showNew && (
        <Card className="border-card-border">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Add New Town</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Town Name</Label>
                <Input
                  value={newTown.town}
                  onChange={(e) => setNewTown({ ...newTown, town: e.target.value })}
                  placeholder="e.g. Hackensack"
                  data-testid="input-new-town-name"
                />
              </div>
              <div>
                <Label className="text-xs">State</Label>
                <Input
                  value={newTown.state}
                  onChange={(e) => setNewTown({ ...newTown, state: e.target.value })}
                  placeholder="e.g. NJ"
                  data-testid="input-new-town-state"
                />
              </div>
              <div>
                <Label className="text-xs">County</Label>
                <Input
                  value={newTown.county}
                  onChange={(e) => setNewTown({ ...newTown, county: e.target.value })}
                  placeholder="e.g. Bergen"
                  data-testid="input-new-town-county"
                />
              </div>
              <div>
                <Label className="text-xs">Territory Area</Label>
                <select
                  value={newTown.area}
                  onChange={(e) => setNewTown({ ...newTown, area: e.target.value })}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                  data-testid="select-new-town-area"
                >
                  <option value="">Select area...</option>
                  {areaNames.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                size="sm"
                onClick={() => createTownMutation.mutate(newTown)}
                disabled={!newTown.town.trim() || !newTown.area || createTownMutation.isPending}
                data-testid="button-save-new-town"
              >
                <Save className="w-3.5 h-3.5 mr-1" /> Save
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowNew(false)} data-testid="button-cancel-new-town">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Filter towns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-filter-towns"
        />
      </div>

      <Card className="border-card-border">
        <div className="divide-y divide-border">
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-muted/50">
            <span className="col-span-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Town</span>
            <span className="col-span-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">State</span>
            <span className="col-span-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">County</span>
            <span className="col-span-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Area</span>
            <span className="col-span-2 text-xs font-medium text-muted-foreground uppercase tracking-wide text-right">Actions</span>
          </div>
          {displayTowns.map((town) => {
            const isEditing = editingTown === town.id;
            return (
              <div key={town.id} className="grid grid-cols-12 gap-2 px-4 py-2 items-center" data-testid={`row-town-${town.id}`}>
                {isEditing ? (
                  <>
                    <div className="col-span-3">
                      <Input className="h-8 text-sm" value={editValues.town ?? town.town}
                        onChange={(e) => setEditValues({ ...editValues, town: e.target.value })}
                        data-testid="input-edit-town-name"
                      />
                    </div>
                    <div className="col-span-1">
                      <Input className="h-8 text-sm" value={editValues.state ?? town.state}
                        onChange={(e) => setEditValues({ ...editValues, state: e.target.value })}
                        data-testid="input-edit-town-state"
                      />
                    </div>
                    <div className="col-span-3">
                      <Input className="h-8 text-sm" value={editValues.county ?? town.county}
                        onChange={(e) => setEditValues({ ...editValues, county: e.target.value })}
                        data-testid="input-edit-town-county"
                      />
                    </div>
                    <div className="col-span-3">
                      <select
                        value={editValues.area ?? town.area}
                        onChange={(e) => setEditValues({ ...editValues, area: e.target.value })}
                        className="w-full h-8 rounded-md border border-input bg-background px-2 text-sm"
                        data-testid="select-edit-town-area"
                      >
                        {areaNames.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2 flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" onClick={() => {
                        updateTownMutation.mutate({ id: town.id, data: editValues });
                      }} data-testid="button-save-edit-town"><Save className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => { setEditingTown(null); setEditValues({}); }} data-testid="button-cancel-edit-town"><X className="w-3.5 h-3.5" /></Button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="col-span-3 text-sm text-foreground truncate">{town.town}</span>
                    <span className="col-span-1 text-sm text-muted-foreground">{town.state}</span>
                    <span className="col-span-3 text-sm text-muted-foreground truncate">{town.county}</span>
                    <span className="col-span-3 text-sm text-muted-foreground truncate">{town.area}</span>
                    <div className="col-span-2 flex gap-1 justify-end">
                      <Button size="icon" variant="ghost" onClick={() => {
                        setEditingTown(town.id);
                        setEditValues({ town: town.town, state: town.state, county: town.county, area: town.area });
                      }} data-testid={`button-edit-town-${town.id}`}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => {
                        if (confirm(`Delete "${town.town}, ${town.state}"?`)) {
                          deleteTownMutation.mutate(town.id);
                        }
                      }} data-testid={`button-delete-town-${town.id}`}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {filteredTowns.length > 50 && (
        <p className="text-xs text-muted-foreground text-center">
          Showing 50 of {filteredTowns.length} towns. Use the filter to narrow results.
        </p>
      )}
    </div>
  );
}
