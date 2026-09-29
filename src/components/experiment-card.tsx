import Link from "next/link";
import { StatusBadge } from "./status-badge";
import { ToolBadge } from "./tool-badge";
import { daysSince } from "@/lib/utils";

interface ExperimentCardProps {
  experiment: {
    id: string;
    title: string;
    tool: string | null;
    skill: string | null;
    status: string;
    tags: string | null;
    createdAt: number;
    startedAt: number | null;
    lastLogAt?: number | null;
  };
}

export function ExperimentCard({ experiment }: ExperimentCardProps) {
  const tags = experiment.tags ? (() => { try { return JSON.parse(experiment.tags!); } catch { return []; } })() : [];
  const staleDays = experiment.lastLogAt ? daysSince(experiment.lastLogAt) : experiment.startedAt ? daysSince(experiment.startedAt) : null;

  return (
    <Link href={`/experiments/${experiment.id}`} className="block">
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-sm text-white leading-tight">{experiment.title}</h3>
          <StatusBadge status={experiment.status} />
        </div>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {experiment.tool && <ToolBadge tool={experiment.tool} />}
          {experiment.skill && (
            <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">{experiment.skill}</span>
          )}
          {staleDays !== null && experiment.status === "active" && (
            <span className={`text-xs px-2 py-0.5 rounded ${staleDays > 7 ? "bg-red-500/20 text-red-400" : staleDays > 3 ? "bg-yellow-500/20 text-yellow-400" : "text-zinc-500"}`}>
              {staleDays === 0 ? "logged today" : `${staleDays}d since last log`}
            </span>
          )}
        </div>
        {tags.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {tags.map((tag: string) => (
              <span key={tag} className="text-[10px] text-zinc-500 bg-zinc-800/50 px-1.5 py-0.5 rounded">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
