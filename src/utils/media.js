export const MEDIA_PAGE_SIZE = 20;
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;
export const MEDIA_ACCEPT = "image/jpeg,image/png,image/webp";
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MEDIA_LIMITS = { alt: 300, title: 150, caption: 500 };

const FIELD_LABELS = {
  alt: "Alternative text",
  title: "Title",
  caption: "Caption",
};

export const MEDIA_FORMAT_OPTIONS = [
  { value: "", label: "All formats" },
  { value: "jpg", label: "JPG" },
  { value: "jpeg", label: "JPEG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WebP" },
];

export const buildMediaUrl = ({
  q = "",
  format = "",
  page = 1,
  limit = MEDIA_PAGE_SIZE,
} = {}) => {
  const params = new URLSearchParams();
  const search = String(q ?? "").trim();

  if (search) params.set("q", search);
  if (format) params.set("format", format);
  if (page > 1) params.set("page", String(page));

  params.set("limit", String(limit));

  return `/media?${params.toString()}`;
};

export const formatMediaBytes = (bytes) => {
  const value = Number(bytes);

  if (!Number.isFinite(value) || value <= 0) {
    return "—";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  const rounded =
    size >= 10 || unitIndex === 0
      ? Math.round(size)
      : Math.round(size * 10) / 10;

  return `${rounded} ${units[unitIndex]}`;
};

export const formatMediaDimensions = (width, height) => {
  const safeWidth = Number(width);
  const safeHeight = Number(height);

  if (!Number.isFinite(safeWidth) || !Number.isFinite(safeHeight)) {
    return "—";
  }

  if (safeWidth <= 0 || safeHeight <= 0) {
    return "—";
  }

  return `${safeWidth} × ${safeHeight}`;
};

export const formatMediaFormat = (format) =>
  typeof format === "string" && format.trim()
    ? format.trim().toUpperCase()
    : "—";

export const mediaTitle = (media) =>
  typeof media?.title === "string" && media.title.trim()
    ? media.title.trim()
    : "Untitled image";

export const validateMediaFile = (file) => {
  if (!file) {
    return { error: "Choose an image to upload." };
  }

  if (!MEDIA_TYPES.includes(file.type)) {
    return { error: "Only JPEG, PNG, or WebP images are allowed." };
  }

  if (file.size > MEDIA_MAX_BYTES) {
    return { error: "Image must be 5 MB or smaller." };
  }

  return { file };
};

export const validateMediaMetadata = (values = {}) => {
  const metadata = {};
  const errors = {};

  Object.keys(MEDIA_LIMITS).forEach((key) => {
    const raw = values[key] ?? "";

    if (typeof raw !== "string") {
      errors[key] = `${FIELD_LABELS[key]} must be text.`;
      return;
    }

    const trimmed = raw.trim();

    if (trimmed.length > MEDIA_LIMITS[key]) {
      errors[key] = `${FIELD_LABELS[key]} must be ${MEDIA_LIMITS[key]} characters or fewer.`;
      return;
    }

    metadata[key] = trimmed;
  });

  return {
    metadata,
    errors,
    valid: Object.keys(errors).length === 0,
  };
};
