"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/status-badge";
import { ToolBadge } from "@/components/tool-badge";
import { LogEntryItem } from "@/components/log-entry";
import { daysSince } from "@/lib/utils";
import { toast } from "sonner";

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
}

interface LogEntry {
  id: string;
  experimentId: string;
  content: string;
  type: string;
  createdAt: number;
}

interface SkillNode {
  id: string;
  name: string;
  category: string;
  proficiency: number;
  confidence: number;
}

interface QueueItem {
  id: string;
  title: string;
  rationale: string | null;
  priority: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [skills, setSkills] = useState<SkillNode[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [recentLogs, setRecentLogs] = useState<(LogEntry & { experimentTitle: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewExp, setShowNewExp] = useState(false);
  const [newExp, setNewExp] = useState({ title: "", hypothesis: "", tool: "", skill: "", tags: "", status: "active" });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [expsRes, skillsRes, queueRes] = await Promise.all([
        fetch("/api/experiments"),
        fetch("/api/skills"),
        fetch("/api/queue"),
      ]);
      const expsData: Experiment[] = await expsRes.json();
      const skillsData: SkillNode[] = await skillsRes.json();
      const queueData: QueueItem[] = await queueRes.json();
      setExperiments(expsData);
      setSkills(skillsData);
      setQueue(queueData);

      // Fetch details for recent experiments to get logs
      const recentExps = expsData.filter(e => e.status === "active" || e.status === "completed").slice(0, 10);
      const logsPromises = recentExps.map(async (exp) => {
        const res = await fetch(`/api/experiments/${exp.id}`);
        const data = await res.json();
        return (data.logEntries || []).map((log: LogEntry) => ({ ...log, experimentTitle: exp.title }));
      });
      const allLogs = (await Promise.all(logsPromises)).flat();
      allLogs.sort((a: LogEntry & { experimentTitle: string }, b: LogEntry & { experimentTitle: string }) => b.createdAt - a.createdAt);
      setRecentLogs(allLogs.slice(0, 10));
    } catch (err) {
      console.error("Failed to load:", err);
    } finally {
      setLoading(false);
    }
  }

  async function createExperiment() {
    try {
      const res = await fetch("/api/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newExp, tags: newExp.tags ? newExp.tags.split(",").map(t => t.trim()) : [] }),
      });
      const data = await res.json();
      toast.success("Experiment created!");
      setShowNewExp(false);
      setNewExp({ title: "", hypothesis: "", tool: "", skill: "", tags: "", status: "active" });
      router.push(`/experiments/${data.id}`);
    } catch { toast.error("Failed to create experiment"); }
  }

  async function startQueueItem(id: string) {
    try {
      const res = await fetch(`/api/queue/${id}/start`, { method: "POST" });
      const data = await res.json();
      toast.success("Experiment started!");
      router.push(`/experiments/${data.id}`);
    } catch { toast.error("Failed to start"); }
  }

  const activeExps = experiments.filter(e => e.status === "active");
  const completedExps = experiments.filter(e => e.status === "completed");

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Dashboard</h1>
          <p className="text-sm text-gray-500">Track your AI coding experiments</p>
        </div>
        <Button onClick={() => setShowNewExp(true)}>+ New Experiment</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Experiments", value: experiments.length },
          { label: "Active", value: activeExps.length },
          { label: "Completed", value: completedExps.length },
          { label: "Skills Tracked", value: skills.length },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="text-3xl font-bold text-gray-100">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Active Experiments</CardTitle></CardHeader>
            <CardContent>
              {activeExps.length === 0 ? (
                <p className="text-gray-500 text-sm">No active experiments. Start one from the queue or create new.</p>
              ) : (
                <div className="space-y-3">
                  {activeExps.map(exp => {
                    const expLogs = recentLogs.filter(l => l.experimentTitle === exp.title);
                    const lastLogTime = expLogs.length > 0 ? expLogs[0].createdAt : exp.startedAt;
                    const days = lastLogTime ? daysSince(lastLogTime) : 999;
                    return (
                      <Link key={exp.id} href={`/experiments/${exp.id}`} className="block">
                        <div className="flex items-center justify-between p-3 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors">
                          <div>
                            <p className="font-medium text-gray-100">{exp.title}</p>
                            <div className="flex gap-2 mt-1">
                              {exp.tool && <ToolBadge tool={exp.tool} />}
                              {exp.skill && <span className="text-xs text-gray-500">{exp.skill}</span>}
                            </div>
                          </div>
                          <span className={`text-xs ${days > 7 ? "text-red-400" : days > 3 ? "text-yellow-400" : "text-gray-500"}`}>
                            {days >= 999 ? "No logs" : `${days}d since last log`}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
            <CardContent>
              {recentLogs.length === 0 ? (
                <p className="text-gray-500 text-sm">No recent activity.</p>
              ) : (
                <div>{recentLogs.map(log => <LogEntryItem key={log.id} entry={log} experimentTitle={log.experimentTitle} />)}</div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Skill Overview</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {skills.map(skill => (
                  <div key={skill.id} className="flex items-center justify-between">
                    <span className="text-sm text-gray-300 truncate mr-2">{skill.name}</span>
                    {skill.proficiency > 0 ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-16 h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${skill.proficiency < 2 ? "bg-red-500" : skill.proficiency <= 3 ? "bg-yellow-500" : "bg-green-500"}`} style={{ width: `${(skill.proficiency / 5) * 100}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-6">{skill.proficiency.toFixed(1)}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-600">untested</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Up Next</CardTitle></CardHeader>
            <CardContent>
              {queue.length === 0 ? (
                <p className="text-gray-500 text-sm">Queue is empty.</p>
              ) : (
                <div className="space-y-3">
                  {queue.slice(0, 5).map(item => (
                    <div key={item.id} className="flex items-center justify-between p-2 rounded border border-gray-800">
                      <div className="flex-1 min-w-0 mr-2">
                        <p className="text-sm font-medium text-gray-300 truncate">{item.title}</p>
                        <p className="text-xs text-gray-500">Priority: {item.priority}</p>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => startQueueItem(item.id)}>Start</Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showNewExp} onOpenChange={setShowNewExp}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Experiment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Title *</label>
              <Input placeholder="e.g. Claude Code + custom CLAUDE.md" value={newExp.title} onChange={e => setNewExp({ ...newExp, title: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Hypothesis</label>
              <Textarea placeholder="What do you expect to happen?" value={newExp.hypothesis} onChange={e => setNewExp({ ...newExp, hypothesis: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Tool</label>
                <Input placeholder="Claude Code, Cursor..." value={newExp.tool} onChange={e => setNewExp({ ...newExp, tool: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Skill</label>
                <Input placeholder="Prompt Engineering..." value={newExp.skill} onChange={e => setNewExp({ ...newExp, skill: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Tags (comma-separated)</label>
              <Input placeholder="api, scaffolding" value={newExp.tags} onChange={e => setNewExp({ ...newExp, tags: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1 block">Status</label>
              <Select value={newExp.status} onChange={e => setNewExp({ ...newExp, status: e.target.value })}>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowNewExp(false)}>Cancel</Button>
              <Button onClick={createExperiment} disabled={!newExp.title}>Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
