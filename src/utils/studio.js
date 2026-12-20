export const STUDIO_STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  draft: "Draft",
  pending: "Pending Review",
  published: "Published",
};

export const STUDIO_STATUS_TONES = {
  submitted: "bg-brand-50 text-brand-800 ring-brand-200",
  under_review: "bg-peri-50 text-peri-800 ring-peri-200",
  approved: "bg-royal-50 text-royal-700 ring-royal-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  draft: "bg-paper-100 text-ink-500 ring-paper-200",
  pending: "bg-peri-50 text-peri-800 ring-peri-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const studioStatusLabel = (status) =>
  STUDIO_STATUS_LABELS[status] ?? status ?? "";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const toDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatStudioDate = (value) => {
  const date = toDate(value);

  return date ? dateFormatter.format(date) : "Not available";
};

export const formatStudioDateTime = (value) => {
  const date = toDate(value);

  return date ? dateTimeFormatter.format(date) : "Not available";
};

export const previewText = (value, length = 160) => {
  const text = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return "";

  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};

export const studioInitials = (value) => {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (!parts.length) return "?";

  return parts.map((part) => part[0]).join("").toUpperCase();
};

export const publicAuthorPath = (slug) =>
  slug ? `/m/author/${encodeURIComponent(slug)}` : null;
