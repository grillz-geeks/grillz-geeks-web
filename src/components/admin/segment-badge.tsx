import { Badge } from "@/components/ui/badge";
import type { OrderSegment } from "@/lib/mock/admin";

export function SegmentBadge({ segment }: { segment: OrderSegment }) {
  return (
    <Badge variant={segment === "recurrent" ? "default" : "outline"}>
      {segment === "recurrent" ? "Recurrent" : "Single"}
    </Badge>
  );
}
