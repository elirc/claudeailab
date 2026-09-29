import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/utils";
import { LOG_TYPE_COLORS } from "@/lib/constants";

interface LogEntryProps {
  entry: {
    id: string;
    content: string;
    type: string;
    createdAt: number;
  };
  experimentTitle?: string;
}

export function LogEntryItem({ entry, experimentTitle }: LogEntryProps) {
  return (
    <div className="flex gap-3 py-3 border-b border-gray-800 last:border-0">
      <Badge className={cn("text-xs h-fit mt-0.5 shrink-0", LOG_TYPE_COLORS[entry.type] || "bg-gray-600")}>
        {entry.type}
      </Badge>
      <div className="flex-1 min-w-0">
        {experimentTitle && (
          <p className="text-xs text-gray-500 mb-1">{experimentTitle}</p>
        )}
        <p className="text-sm text-gray-300">{entry.content}</p>
        <p className="text-xs text-gray-500 mt-1">{formatRelativeTime(entry.createdAt)}</p>
      </div>
    </div>
  );
}
