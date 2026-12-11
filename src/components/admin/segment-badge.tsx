import { Badge } from "@/components/platform/badge";
import type { OrderSegment } from "@/lib/mock/admin";

/** Igual ao SEGMENT_BADGE do artefato: sem tom de cor, só a variante. */
export function SegmentBadge({ segment }: { segment: OrderSegment }) {
  return (
    <Badge variant={segment === "recurrent" ? "default" : "outline"}>
      {segment === "recurrent" ? "Recurrent" : "Single"}
    </Badge>
  );
}
