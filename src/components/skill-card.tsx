interface SkillCardProps {
  skill: {
    id: string;
    name: string;
    category: string | null;
    proficiency: number;
    confidence: number;
  };
  onClick?: () => void;
}

export function SkillCard({ skill, onClick }: SkillCardProps) {
  const profColor = skill.proficiency >= 4 ? "bg-green-500" : skill.proficiency >= 2 ? "bg-yellow-500" : skill.proficiency > 0 ? "bg-red-500" : "bg-zinc-700";

  return (
    <div onClick={onClick} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-colors cursor-pointer">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-medium text-sm text-white">{skill.name}</h3>
          {skill.category && (
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{skill.category}</span>
          )}
        </div>
        <span className="text-xs text-zinc-500">{skill.confidence} exp{skill.confidence !== 1 ? "s" : ""}</span>
      </div>
      <div className="mt-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${profColor} transition-all`} style={{ width: `${(skill.proficiency / 5) * 100}%` }} />
          </div>
          <span className="text-xs text-zinc-400 tabular-nums w-6 text-right">
            {skill.proficiency > 0 ? skill.proficiency.toFixed(1) : "\u2014"}
          </span>
        </div>
      </div>
      {skill.confidence === 0 && (
        <p className="text-[10px] text-zinc-600 mt-2">Untested</p>
      )}
    </div>
  );
}
