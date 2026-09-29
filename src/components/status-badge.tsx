import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATUS_COLORS } from "@/lib/constants";

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={cn("text-xs", STATUS_COLORS[status] || "bg-gray-600 text-gray-100")}>
      {status}
    </Badge>
  );
}
