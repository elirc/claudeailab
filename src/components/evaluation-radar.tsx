"use client";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { DIMENSION_LABELS } from "@/lib/constants";

interface EvaluationRadarProps {
  evaluations: Array<{ dimension: string; score: number }>;
  size?: number;
}

export function EvaluationRadar({ evaluations, size = 250 }: EvaluationRadarProps) {
  const data = Object.entries(DIMENSION_LABELS).map(([key, label]) => {
    const eval_ = evaluations.find((e) => e.dimension === key);
    return { dimension: label, score: eval_?.score || 0, fullMark: 5 };
  });

  return (
    <ResponsiveContainer width="100%" height={size}>
      <RadarChart data={data}>
        <PolarGrid stroke="#27272a" />
        <PolarAngleAxis dataKey="dimension" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
        <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: "#52525b", fontSize: 10 }} />
        <Radar name="Score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
