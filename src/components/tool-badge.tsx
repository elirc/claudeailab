import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TOOL_COLORS } from "@/lib/constants";

export function ToolBadge({ tool }: { tool: string }) {
  return (
    <Badge variant="outline" className={cn("text-xs", TOOL_COLORS[tool] || "bg-gray-600/20 text-gray-300 border-gray-600/50")}>
      {tool}
    </Badge>
  );
}
