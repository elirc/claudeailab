"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import { ToolBadge } from "@/components/tool-badge";
import { LogEntryItem } from "@/components/log-entry";
import { formatDate } from "@/lib/utils";
import { DEFAULT_DIMENSIONS, DIMENSION_LABELS, LOG_TYPES, STATUS_OPTIONS } from "@/lib/constants";
import { toast } from "sonner";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";

interface Evaluation {
  id: string;
  dimension: string;
  score: number;
  notes: string | null;
}

interface LogEntry {
  id: string;
  content: string;
  type: string;
  createdAt: number;
}

interface Experiment {
  id: string;
  title: string;
  hypothesis: string | null;
  tool: string | null;
  skill: string | null;
  status: string;
  tags: string[];
  outcome: string | null;
  startedAt: number | null;
  completedAt: number | null;
  createdAt: number;
  evaluations: Evaluation[];
  logEntries: LogEntry[];
}

export default function ExperimentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<string, { score: number; notes: string }>>({});
  const [newLog, setNewLog] = useState({ content: "", type: "observation" });
  const [editDetails, setEditDetails] = useState({ hypothesis: "", outcome: "", tool: "", skill: "", tags: "" });

  const loadExperiment = useCallback(async () => {
    try {
      const res = await fetch(`/api/experiments/${id}`);
      const data: Experiment = await res.json();
      setExperiment(data);

      const scoreMap: Record<string, { score: number; notes: string }> = {};
      for (const d of DEFAULT_DIMENSIONS) {
        const ev = data.evaluations.find(e => e.dimension === d);
        scoreMap[d] = { score: ev?.score || 3, notes: ev?.notes || "" };
      }
      setScores(scoreMap);
      setEditDetails({
        hypothesis: data.hypothesis || "",
        outcome: data.outcome || "",
        tool: data.tool || "",
        skill: data.skill || "",
        tags: data.tags?.join(", ") || "",
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { loadExperiment(); }, [loadExperiment]);

  async function updateStatus(status: string) {
    await fetch(`/api/experiments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    toast.success(`Status changed to ${status}`);
    loadExperiment();
  }

  async function saveEvaluation(dimension: string) {
    const s = scores[dimension];
    await fetch(`/api/experiments/${id}/evaluations`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dimension, score: s.score, notes: s.notes }),
    });
    toast.success(`${DIMENSION_LABELS[dimension]} score saved`);
    loadExperiment();
  }

  async function saveAllEvaluations() {
    for (const dimension of DEFAULT_DIMENSIONS) {
      const s = scores[dimension];
      await fetch(`/api/experiments/${id}/evaluations`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dimension, score: s.score, notes: s.notes }),
      });
    }
    toast.success("All scores saved!");
    loadExperiment();
  }

  async function addLogEntry() {
    if (!newLog.content) return;
    await fetch(`/api/experiments/${id}/logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLog),
    });
    toast.success("Log entry added");
    setNewLog({ content: "", type: "observation" });
    loadExperiment();
  }

  async function saveDetails() {
    await fetch(`/api/experiments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editDetails,
        tags: editDetails.tags ? editDetails.tags.split(",").map(t => t.trim()) : [],
      }),
    });
    toast.success("Details saved");
    loadExperiment();
  }

  async function archiveExperiment() {
    if (!confirm("Archive this experiment?")) return;
    await fetch(`/api/experiments/${id}`, { method: "DELETE" });
    toast.success("Experiment archived");
    router.push("/experiments");
  }

  if (loading) return <div className="text-gray-500 text-center py-12">Loading...</div>;
  if (!experiment) return <div className="text-gray-500 text-center py-12">Experiment not found</div>;

  const radarData = DEFAULT_DIMENSIONS.map(d => ({
    dimension: DIMENSION_LABELS[d],
    score: experiment.evaluations.find(e => e.dimension === d)?.score || 0,
    fullMark: 5,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 mb-2">{experiment.title}</h1>
          <div className="flex items-center gap-3">
            <StatusBadge status={experiment.status} />
            {experiment.tool && <ToolBadge tool={experiment.tool} />}
            {experiment.skill && <Badge variant="secondary" className="text-xs">{experiment.skill}</Badge>}
            {experiment.tags.map(tag => <Badge key={tag} variant="outline" className="text-xs text-gray-500">{tag}</Badge>)}
          </div>
        </div>
        <Select className="w-36" value={experiment.status} onChange={e => updateStatus(e.target.value)}>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="evaluations">
        <TabsList>
          <TabsTrigger value="evaluations">Evaluations</TabsTrigger>
          <TabsTrigger value="journal">Journal ({experiment.logEntries.length})</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* Evaluations Tab */}
        <TabsContent value="evaluations">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Score Radar</CardTitle></CardHeader>
              <CardContent>
                {experiment.evaluations.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#374151" />
                      <PolarAngleAxis dataKey="dimension" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: "#6b7280" }} />
                      <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-sm text-center py-12">No evaluations yet. Score this experiment below.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Dimensions</CardTitle>
                  <Button size="sm" onClick={saveAllEvaluations}>Save All</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {DEFAULT_DIMENSIONS.map(d => (
                    <div key={d} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-300">{DIMENSION_LABELS[d]}</label>
                        <span className="text-sm font-bold text-gray-100">{scores[d]?.score || 3}</span>
                      </div>
                      <input
                        type="range" min={1} max={5} step={1}
                        value={scores[d]?.score || 3}
                        onChange={e => setScores({ ...scores, [d]: { ...scores[d], score: Number(e.target.value) } })}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-800 accent-blue-500"
                      />
                      <Input
                        placeholder="Notes..."
                        className="text-xs h-8"
                        value={scores[d]?.notes || ""}
                        onChange={e => setScores({ ...scores, [d]: { ...scores[d], notes: e.target.value } })}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Journal Tab */}
        <TabsContent value="journal">
          <Card>
            <CardHeader><CardTitle>Add Entry</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Textarea
                  placeholder="What did you observe, learn, or decide?"
                  className="flex-1"
                  value={newLog.content}
                  onChange={e => setNewLog({ ...newLog, content: e.target.value })}
                />
                <div className="flex flex-col gap-2">
                  <Select value={newLog.type} onChange={e => setNewLog({ ...newLog, type: e.target.value })}>
                    {LOG_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </Select>
                  <Button onClick={addLogEntry} disabled={!newLog.content}>Add</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardContent className="pt-6">
              {experiment.logEntries.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-8">No journal entries yet.</p>
              ) : (
                <div>
                  {experiment.logEntries.map(log => <LogEntryItem key={log.id} entry={log} />)}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Hypothesis</label>
                <Textarea value={editDetails.hypothesis} onChange={e => setEditDetails({ ...editDetails, hypothesis: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Outcome</label>
                <Textarea value={editDetails.outcome} onChange={e => setEditDetails({ ...editDetails, outcome: e.target.value })} placeholder="What actually happened?" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">Tool</label>
                  <Input value={editDetails.tool} onChange={e => setEditDetails({ ...editDetails, tool: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">Skill</label>
                  <Input value={editDetails.skill} onChange={e => setEditDetails({ ...editDetails, skill: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Tags (comma-separated)</label>
                <Input value={editDetails.tags} onChange={e => setEditDetails({ ...editDetails, tags: e.target.value })} />
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Created: {formatDate(experiment.createdAt)}</p>
                {experiment.startedAt && <p>Started: {formatDate(experiment.startedAt)}</p>}
                {experiment.completedAt && <p>Completed: {formatDate(experiment.completedAt)}</p>}
              </div>
              <div className="flex justify-between">
                <Button variant="destructive" onClick={archiveExperiment}>Archive Experiment</Button>
                <Button onClick={saveDetails}>Save Details</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
