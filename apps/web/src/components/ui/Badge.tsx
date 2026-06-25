import type { Classification, FollowUpStatus } from "@altum/shared";
import { CLASSIFICATION_META, STATUS_META } from "@/lib/i18n";

export function ClassificationBadge({ value }: { value: Classification }) {
  const m = CLASSIFICATION_META[value];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${m.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

export function StatusBadge({ value }: { value: FollowUpStatus }) {
  const m = STATUS_META[value];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${m.badge}`}
    >
      {m.label}
    </span>
  );
}
