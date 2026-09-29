"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DIMENSION_LABELS, DEFAULT_DIMENSIONS } from "@/lib/constants";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface Experiment {
  id: string;
  title: string;
  tool: string | null;
  skill: string | null;
  status: string;
  completedAt: number | null;
  evaluations: { dimension: string; score: number }[];
}

export default function InsightsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const [compareTool1, setCompareTool1] = useState("");
  const [compareTool2, setCompareTool2] = useState("");

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const res = await fetch("/api/experiments?status=completed");
      const exps: Experiment[] = await res.json();

      // Fetch evaluations for each
      const detailed = await Promise.all(
        exps.map(async (exp) => {
          const r = await fetch(`/api/experiments/${exp.id}`);
          const d = await r.json();
          return { ...exp, evaluations: d.evaluations || [] };
        })
      );
      setExperiments(detailed);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  if (loading) return <div className="text-gray-500 text-center py-12">Loading...</div>;

  if (experiments.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-100">Insights</h1>
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Not enough data yet. Complete some experiments with evaluations to see insights.
          </CardContent>
        </Card>
      </div>
    );
  }

  // Score by Tool
  const tools = [...new Set(experiments.map(e => e.tool).filter(Boolean))] as string[];
  const toolScores = tools.map(tool => {
    const toolExps = experiments.filter(e => e.tool === tool);
    const row: Record<string, string | number> = { tool };
    for (const dim of DEFAULT_DIMENSIONS) {
      const scores = toolExps.flatMap(e => e.evaluations.filter(ev => ev.dimension === dim).map(ev => ev.score));
      row[dim] = scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
    }
    return row;
  });

  // Score by Skill
  const skillNames = [...new Set(experiments.map(e => e.skill).filter(Boolean))] as string[];
  const skillScores = skillNames.map(skill => {
    const skillExps = experiments.filter(e => e.skill === skill);
    const row: Record<string, string | number> = { skill };
    for (const dim of DEFAULT_DIMENSIONS) {
      const scores = skillExps.flatMap(e => e.evaluations.filter(ev => ev.dimension === dim).map(ev => ev.score));
      row[dim] = scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0;
    }
    return row;
  });

  // Progress Over Time
  const monthlyData: Record<string, { total: number; count: number }> = {};
  experiments.forEach(exp => {
    if (!exp.completedAt) return;
    const date = new Date(exp.completedAt * 1000);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const avgScore = exp.evaluations.length > 0
      ? exp.evaluations.reduce((a, b) => a + b.score, 0) / exp.evaluations.length
      : 0;
    if (!monthlyData[key]) monthlyData[key] = { total: 0, count: 0 };
    monthlyData[key].total += avgScore;
    monthlyData[key].count += 1;
  });
  const timelineData = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { total, count }]) => ({ month, avgScore: Math.round((total / count) * 10) / 10 }));

  // Tool Comparison Radar
  function getToolRadar(tool: string) {
    const toolExps = experiments.filter(e => e.tool === tool);
    return DEFAULT_DIMENSIONS.map(dim => {
      const scores = toolExps.flatMap(e => e.evaluations.filter(ev => ev.dimension === dim).map(ev => ev.score));
      return {
        dimension: DIMENSION_LABELS[dim],
        score: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : 0,
      };
    });
  }

  // Most/Least Effective
  const scored = experiments.map(exp => ({
    ...exp,
    avgScore: exp.evaluations.length > 0
      ? Math.round((exp.evaluations.reduce((a, b) => a + b.score, 0) / exp.evaluations.length) * 10) / 10
      : 0,
  })).filter(e => e.avgScore > 0);
  const topExps = [...scored].sort((a, b) => b.avgScore - a.avgScore).slice(0, 3);
  const bottomExps = [...scored].sort((a, b) => a.avgScore - b.avgScore).slice(0, 3);

  const comparisonData = compareTool1 && compareTool2
    ? DEFAULT_DIMENSIONS.map(dim => {
        const radar1 = getToolRadar(compareTool1);
        const radar2 = getToolRadar(compareTool2);
        return {
          dimension: DIMENSION_LABELS[dim],
          [compareTool1]: radar1.find(r => r.dimension === DIMENSION_LABELS[dim])?.score || 0,
          [compareTool2]: radar2.find(r => r.dimension === DIMENSION_LABELS[dim])?.score || 0,
        };
      })
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-100">Insights</h1>

      <div className="grid grid-cols-2 gap-6">
        {/* Score by Tool */}
        <Card>
          <CardHeader><CardTitle>Score by Tool</CardTitle></CardHeader>
          <CardContent>
            {toolScores.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={toolScores}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="tool" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis domain={[0, 5]} tick={{ fill: "#9ca3af" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", color: "#e5e7eb" }} />
                  <Legend />
                  {DEFAULT_DIMENSIONS.map((dim, i) => (
                    <Bar key={dim} dataKey={dim} name={DIMENSION_LABELS[dim]} fill={COLORS[i]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-sm">No data</p>}
          </CardContent>
        </Card>

        {/* Score by Skill */}
        <Card>
          <CardHeader><CardTitle>Score by Skill</CardTitle></CardHeader>
          <CardContent>
            {skillScores.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={skillScores}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="skill" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis domain={[0, 5]} tick={{ fill: "#9ca3af" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", color: "#e5e7eb" }} />
                  <Legend />
                  {DEFAULT_DIMENSIONS.map((dim, i) => (
                    <Bar key={dim} dataKey={dim} name={DIMENSION_LABELS[dim]} fill={COLORS[i]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-sm">No data</p>}
          </CardContent>
        </Card>

        {/* Progress Over Time */}
        <Card>
          <CardHeader><CardTitle>Progress Over Time</CardTitle></CardHeader>
          <CardContent>
            {timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis domain={[0, 5]} tick={{ fill: "#9ca3af" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", color: "#e5e7eb" }} />
                  <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-sm">Not enough data</p>}
          </CardContent>
        </Card>

        {/* Tool Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Tool Comparison</CardTitle>
            <div className="flex gap-2 mt-2">
              <Select className="w-40" value={compareTool1} onChange={e => setCompareTool1(e.target.value)}>
                <option value="">Select tool</option>
                {tools.map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
              <span className="text-gray-500 self-center">vs</span>
              <Select className="w-40" value={compareTool2} onChange={e => setCompareTool2(e.target.value)}>
                <option value="">Select tool</option>
                {tools.map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {compareTool1 && compareTool2 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={comparisonData}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: "#6b7280" }} />
                  <Radar name={compareTool1} dataKey={compareTool1} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  <Radar name={compareTool2} dataKey={compareTool2} stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-500 text-sm text-center py-12">Select two tools to compare</p>}
          </CardContent>
        </Card>
      </div>

      {/* Most/Least Effective */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Most Effective</CardTitle></CardHeader>
          <CardContent>
            {topExps.length > 0 ? (
              <div className="space-y-3">
                {topExps.map((exp, i) => (
                  <div key={exp.id} className="flex items-center justify-between p-3 rounded border border-green-900/50 bg-green-950/30">
                    <div>
                      <p className="font-medium text-gray-100">{exp.title}</p>
                      <p className="text-xs text-gray-500">{exp.tool}</p>
                    </div>
                    <Badge className="bg-green-600 text-green-100">{exp.avgScore.toFixed(1)}</Badge>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No scored experiments</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Least Effective</CardTitle></CardHeader>
          <CardContent>
            {bottomExps.length > 0 ? (
              <div className="space-y-3">
                {bottomExps.map((exp, i) => (
                  <div key={exp.id} className="flex items-center justify-between p-3 rounded border border-red-900/50 bg-red-950/30">
                    <div>
                      <p className="font-medium text-gray-100">{exp.title}</p>
                      <p className="text-xs text-gray-500">{exp.tool}</p>
                    </div>
                    <Badge className="bg-red-600 text-red-100">{exp.avgScore.toFixed(1)}</Badge>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-500 text-sm">No scored experiments</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
