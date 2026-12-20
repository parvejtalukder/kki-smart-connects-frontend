const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const toDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatPublicDate = (value) => {
  const date = toDate(value);

  return date ? dateFormatter.format(date) : "Not available";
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

export const previewOf = (value, length = 240) => {
  const text = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return "";

  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};

export const featuredImageOf = (value) => {
  if (!value) return null;

  if (typeof value === "string") {
    return { url: value, alt: "", caption: "" };
  }

  const url =
    value.url ||
    value.secureUrl ||
    value.secure_url ||
    value.src ||
    "";

  if (!url) return null;

  return {
    url,
    alt: value.alt || "",
    caption: value.caption || "",
  };
};

export const authorPath = (author) => {
  const identifier = author?.slug || author?._id;

  return identifier ? `/m/author/${encodeURIComponent(String(identifier))}` : "/m/authors";
};

export const categorySegmentOf = (value) => {
  const category =
    typeof value === "string"
      ? value.trim().toLowerCase().replace(/\s+/g, "-")
      : "";

  return /^[a-z0-9-]{1,60}$/.test(category) ? category : "";
};

export const articlePath = (article) => {
  const identifier = article?.slug || article?._id;
  const category = categorySegmentOf(article?.category);

  if (!identifier) return "/m";

  return category
    ? `/m/${category}/${encodeURIComponent(String(identifier))}`
    : `/m/article/${encodeURIComponent(String(identifier))}`;
};

export const authorPagePath = (identifier, page) => {
  const base = `/m/author/${encodeURIComponent(String(identifier))}`;

  return page > 1 ? `${base}?page=${page}` : base;
};

export const directoryPagePath = (page, search) => {
  const params = new URLSearchParams();

  if (search) params.set("q", search);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();

  return query ? `/m/authors?${query}` : "/m/authors";
};

export const parsePageNumber = (value) => {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number.parseInt(raw, 10);

  return Number.isInteger(page) && page > 0 ? page : 1;
};

export const readSearchValue = (value) => {
  const raw = Array.isArray(value) ? value[0] : value;

  return typeof raw === "string" ? raw.trim().slice(0, 100) : "";
};
