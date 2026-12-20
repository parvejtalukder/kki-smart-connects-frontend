import { STUDIO_STATUS_TONES, studioStatusLabel } from "@/utils/studio";

const StudioStatusBadge = ({ status }) => (
  <span
    role="status"
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
      STUDIO_STATUS_TONES[status] ?? "bg-paper-100 text-ink-500 ring-paper-200"
    }`}
  >
    {studioStatusLabel(status)}
  </span>
);

export default StudioStatusBadge;
