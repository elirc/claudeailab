"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface QueueItem {
  id: string;
  title: string;
  rationale: string | null;
  skillNodeId: string | null;
  priority: number;
  createdAt: number;
}

interface SkillNode {
  id: string;
  name: string;
}

export default function QueuePage() {
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [skills, setSkills] = useState<SkillNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", rationale: "", skillNodeId: "", priority: "5" });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const [qRes, sRes] = await Promise.all([fetch("/api/queue"), fetch("/api/skills")]);
      setQueue(await qRes.json());
      setSkills(await sRes.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function addToQueue() {
    try {
      await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          rationale: form.rationale || null,
          skillNodeId: form.skillNodeId || null,
          priority: parseInt(form.priority) || 10,
        }),
      });
      toast.success("Added to queue!");
      setForm({ title: "", rationale: "", skillNodeId: "", priority: "5" });
      loadData();
    } catch { toast.error("Failed to add"); }
  }

  async function startExperiment(id: string) {
    try {
      const res = await fetch(`/api/queue/${id}/start`, { method: "POST" });
      const data = await res.json();
      toast.success("Experiment started!");
      router.push(`/experiments/${data.id}`);
    } catch { toast.error("Failed to start"); }
  }

  async function movePriority(id: string, direction: "up" | "down") {
    const item = queue.find(q => q.id === id);
    if (!item) return;
    const newPriority = direction === "up" ? Math.max(1, item.priority - 1) : item.priority + 1;
    await fetch(`/api/queue/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priority: newPriority }),
    });
    loadData();
  }

  async function deleteItem(id: string) {
    if (!confirm("Remove from queue?")) return;
    await fetch(`/api/queue/${id}`, { method: "DELETE" });
    toast.success("Removed");
    loadData();
  }

  const skillMap = skills.reduce((acc, s) => { acc[s.id] = s.name; return acc; }, {} as Record<string, string>);

  if (loading) return <div className="text-gray-500 text-center py-12">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Experiment Queue</h1>
        <p className="text-sm text-gray-500">Prioritized backlog of experiments to try next</p>
      </div>

      {queue.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Queue is empty. Add experiments you want to try below.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {queue.map((item, idx) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-xs" onClick={() => movePriority(item.id, "up")} disabled={idx === 0}>↑</Button>
                    <span className="text-lg font-bold text-gray-400 w-8 text-center">{item.priority}</span>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-xs" onClick={() => movePriority(item.id, "down")}>↓</Button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-100">{item.title}</h3>
                    {item.rationale && <p className="text-sm text-gray-400 mt-1 line-clamp-2">{item.rationale}</p>}
                    {item.skillNodeId && skillMap[item.skillNodeId] && (
                      <Badge variant="secondary" className="text-xs mt-2">{skillMap[item.skillNodeId]}</Badge>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" onClick={() => startExperiment(item.id)}>Start</Button>
                    <Button size="sm" variant="ghost" className="text-red-400" onClick={() => deleteItem(item.id)}>×</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add to Queue Form */}
      <Card>
        <CardHeader><CardTitle>Add to Queue</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Title *</label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What do you want to test?" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Rationale</label>
              <Textarea value={form.rationale} onChange={e => setForm({ ...form, rationale: e.target.value })} placeholder="Why does this matter?" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Linked Skill</label>
                <Select value={form.skillNodeId} onChange={e => setForm({ ...form, skillNodeId: e.target.value })}>
                  <option value="">None</option>
                  {skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Priority (1=highest)</label>
                <Input type="number" min="1" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={addToQueue} disabled={!form.title}>Add to Queue</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
