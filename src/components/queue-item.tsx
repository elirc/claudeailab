interface QueueItemProps {
  item: {
    id: string;
    title: string;
    rationale: string | null;
    priority: number;
    skillNodeId: string | null;
    skillName?: string | null;
  };
  onStart?: () => void;
  onDelete?: () => void;
}

export function QueueItem({ item, onStart, onDelete }: QueueItemProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-start gap-3">
      <span className="text-xs font-mono text-zinc-500 bg-zinc-800 px-2 py-1 rounded mt-0.5">#{item.priority}</span>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-sm text-white">{item.title}</h3>
        {item.rationale && <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{item.rationale}</p>}
        {item.skillName && (
          <span className="inline-block text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded mt-2">{item.skillName}</span>
        )}
      </div>
      <div className="flex gap-1 shrink-0">
        {onStart && (
          <button onClick={onStart} className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors">
            Start
          </button>
        )}
        {onDelete && (
          <button onClick={onDelete} className="text-xs px-2 py-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-md transition-colors">
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
