export const ADMIN_PAGE_SIZE = 20;
export const MAX_REVIEW_NOTE = 500;

export const APPLICATION_STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export const CATEGORY_OPTIONS = [
  { value: "", label: "All categories" },
  { value: "Poem", label: "Poem" },
  { value: "Article", label: "Article" },
  { value: "Story", label: "Story" },
  { value: "Essay", label: "Essay" },
];

export const POST_STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending Review" },
  { value: "published", label: "Published" },
];

export const VERIFICATION_OPTIONS = [
  { value: "", label: "All authors" },
  { value: "true", label: "Verified" },
  { value: "false", label: "Unverified" },
];

export const STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  draft: "Draft",
  pending: "Pending Review",
  published: "Published",
};

export const STATUS_TONES = {
  submitted: "bg-brand-50 text-brand-800 ring-brand-200",
  under_review: "bg-peri-50 text-peri-800 ring-peri-200",
  approved: "bg-royal-50 text-royal-700 ring-royal-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  draft: "bg-paper-100 text-ink-500 ring-paper-200",
  pending: "bg-brand-50 text-brand-800 ring-brand-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const REVIEW_ACTIONS = {
  submitted: ["under_review", "approved", "rejected"],
  under_review: ["approved", "rejected"],
  approved: [],
  rejected: [],
};

export const adminFieldClass =
  "h-11 w-full rounded-xl border border-paper-200 bg-white px-3 text-sm text-ink outline-none transition placeholder:text-ink-300 focus:border-royal-400 focus:ring-2 focus:ring-royal-100";

export const adminPanelClass =
  "rounded-2xl border border-paper-200 bg-white p-4 shadow-sm sm:p-5";

export const statusLabel = (status) => STATUS_LABELS[status] ?? status ?? "";

export const canReview = (status, action) =>
  (REVIEW_ACTIONS[status] ?? []).includes(action);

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

export const formatDate = (value) => {
  const date = toDate(value);

  return date ? dateFormatter.format(date) : "Not available";
};

export const formatDateTime = (value) => {
  const date = toDate(value);

  return date ? dateTimeFormatter.format(date) : "Not available";
};

export const initialsOf = (value) => {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (!parts.length) return "?";

  return parts.map((part) => part[0]).join("").toUpperCase();
};

export const buildAdminUrl = (path, params = {}) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === "" || value === null || value === undefined) return;
    search.set(key, String(value));
  });

  const query = search.toString();

  return query ? `${path}?${query}` : path;
};
