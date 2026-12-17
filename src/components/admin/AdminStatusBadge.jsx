import { STATUS_TONES, statusLabel } from "@/utils/admin";

const AdminStatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
      STATUS_TONES[status] ?? "bg-paper-100 text-ink-500 ring-paper-200"
    }`}
  >
    {statusLabel(status)}
  </span>
);

export default AdminStatusBadge;
