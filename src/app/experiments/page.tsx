"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/status-badge";
import { ToolBadge } from "@/components/tool-badge";
import { formatDate } from "@/lib/utils";
import { STATUS_OPTIONS } from "@/lib/constants";
import { toast } from "sonner";

interface Experiment {
  id: string;
  title: string;
  hypothesis: string | null;
  tool: string | null;
  skill: string | null;
  status: string;
  tags: string[];
  createdAt: number;
}

export default function ExperimentsPage() {
  const router = useRouter();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [toolFilter, setToolFilter] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", hypothesis: "", tool: "", skill: "", tags: "", status: "active" });

  useEffect(() => { loadExperiments(); }, [search, statusFilter, toolFilter]);

  async function loadExperiments() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (toolFilter) params.set("tool", toolFilter);
    try {
      const res = await fetch(`/api/experiments?${params}`);
      setExperiments(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function createExperiment() {
    try {
      const res = await fetch("/api/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tags: form.tags ? form.tags.split(",").map(t => t.trim()) : [] }),
      });
      const data = await res.json();
      toast.success("Experiment created!");
      setShowNew(false);
      setForm({ title: "", hypothesis: "", tool: "", skill: "", tags: "", status: "active" });
      router.push(`/experiments/${data.id}`);
    } catch { toast.error("Failed to create"); }
  }

  const tools = [...new Set(experiments.map(e => e.tool).filter(Boolean))] as string[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-100">Experiments</h1>
        <Button onClick={() => setShowNew(true)}>+ New Experiment</Button>
      </div>

      <div className="flex gap-4">
        <Input placeholder="Search experiments..." className="max-w-sm" value={search} onChange={e => setSearch(e.target.value)} />
        <Select className="w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select className="w-40" value={toolFilter} onChange={e => setToolFilter(e.target.value)}>
          <option value="">All Tools</option>
          {tools.map(t => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>

      {loading ? (
        <div className="text-gray-500 text-center py-12">Loading...</div>
      ) : experiments.length === 0 ? (
        <div className="text-gray-500 text-center py-12">No experiments found. Create your first one!</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {experiments.map(exp => (
            <Link key={exp.id} href={`/experiments/${exp.id}`}>
              <Card className="hover:border-gray-700 transition-colors cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-gray-100 line-clamp-1">{exp.title}</h3>
                    <StatusBadge status={exp.status} />
                  </div>
                  {exp.hypothesis && <p className="text-sm text-gray-400 line-clamp-2 mb-3">{exp.hypothesis}</p>}
                  <div className="flex flex-wrap gap-2 mb-2">
                    {exp.tool && <ToolBadge tool={exp.tool} />}
                    {exp.skill && <Badge variant="secondary" className="text-xs">{exp.skill}</Badge>}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {exp.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs text-gray-500">{tag}</Badge>)}
                  </div>
                  <p className="text-xs text-gray-600">{formatDate(exp.createdAt)}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Experiment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Title *</label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Experiment title" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Hypothesis</label>
              <Textarea value={form.hypothesis} onChange={e => setForm({ ...form, hypothesis: e.target.value })} placeholder="What do you expect?" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Tool</label>
                <Input value={form.tool} onChange={e => setForm({ ...form, tool: e.target.value })} placeholder="Claude Code, Cursor..." />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Skill</label>
                <Input value={form.skill} onChange={e => setForm({ ...form, skill: e.target.value })} placeholder="Skill area" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Tags</label>
              <Input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="comma, separated, tags" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Status</label>
              <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button onClick={createExperiment} disabled={!form.title}>Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
