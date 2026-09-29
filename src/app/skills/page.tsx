"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SKILL_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

interface SkillNode {
  id: string;
  name: string;
  category: string | null;
  proficiency: number;
  confidence: number;
}

interface Experiment {
  id: string;
  title: string;
  status: string;
  tool: string | null;
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<SkillNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [linkedExps, setLinkedExps] = useState<Experiment[]>([]);
  const [form, setForm] = useState({ name: "", category: "techniques" });

  useEffect(() => { loadSkills(); }, []);

  async function loadSkills() {
    try {
      const res = await fetch("/api/skills");
      setSkills(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function createSkill() {
    try {
      await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      toast.success("Skill added!");
      setShowNew(false);
      setForm({ name: "", category: "techniques" });
      loadSkills();
    } catch { toast.error("Failed to create skill"); }
  }

  async function deleteSkill(id: string) {
    if (!confirm("Delete this skill?")) return;
    await fetch(`/api/skills/${id}`, { method: "DELETE" });
    toast.success("Skill deleted");
    loadSkills();
  }

  async function toggleExpand(skill: SkillNode) {
    if (expanded === skill.id) {
      setExpanded(null);
      return;
    }
    setExpanded(skill.id);
    try {
      const res = await fetch(`/api/experiments?skill=${encodeURIComponent(skill.name)}`);
      setLinkedExps(await res.json());
    } catch { setLinkedExps([]); }
  }

  const grouped = skills.reduce((acc, s) => {
    const cat = s.category || "uncategorized";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s);
    return acc;
  }, {} as Record<string, SkillNode[]>);

  if (loading) return <div className="text-gray-500 text-center py-12">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Skill Map</h1>
          <p className="text-sm text-gray-500">Track your proficiency across AI coding skills</p>
        </div>
        <Button onClick={() => setShowNew(true)}>+ Add Skill</Button>
      </div>

      {skills.length === 0 ? (
        <div className="text-gray-500 text-center py-12">No skills yet. Add your first skill area to start tracking.</div>
      ) : (
        Object.entries(grouped).map(([category, nodes]) => (
          <div key={category}>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">{category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nodes.map(skill => (
                <Card key={skill.id} className="cursor-pointer hover:border-gray-700 transition-colors" onClick={() => toggleExpand(skill)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-medium text-gray-100">{skill.name}</h3>
                      <Badge variant="secondary" className="text-xs">{skill.category}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-20">Proficiency</span>
                        {skill.proficiency > 0 ? (
                          <div className="flex items-center gap-2 flex-1">
                            <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${skill.proficiency < 2 ? "bg-red-500" : skill.proficiency <= 3 ? "bg-yellow-500" : "bg-green-500"}`}
                                style={{ width: `${(skill.proficiency / 5) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-300 w-8">{skill.proficiency.toFixed(1)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-600">untested</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{skill.confidence} experiment{skill.confidence !== 1 ? "s" : ""}</span>
                        <span className="text-gray-600">→</span>
                      </div>
                    </div>

                    {expanded === skill.id && (
                      <div className="mt-4 pt-3 border-t border-gray-800" onClick={e => e.stopPropagation()}>
                        <p className="text-xs text-gray-400 mb-2">Linked Experiments:</p>
                        {linkedExps.length === 0 ? (
                          <p className="text-xs text-gray-600">None yet</p>
                        ) : (
                          <div className="space-y-1">
                            {linkedExps.map(exp => (
                              <div key={exp.id} className="text-xs text-gray-400 flex justify-between">
                                <span className="truncate">{exp.title}</span>
                                <Badge variant="secondary" className="text-xs ml-2 shrink-0">{exp.status}</Badge>
                              </div>
                            ))}
                          </div>
                        )}
                        <Button size="sm" variant="destructive" className="mt-3 w-full" onClick={() => deleteSkill(skill.id)}>
                          Delete Skill
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Skill</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Name</label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Prompt Engineering" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Category</label>
              <Select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button onClick={createSkill} disabled={!form.name}>Add</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
