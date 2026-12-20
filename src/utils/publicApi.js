const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const fetchPublicJson = async (path) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json" },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed (${response.status})`
    );

    error.status = response.status;

    throw error;
  }

  return data;
};

const buildQuery = (params) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;

    search.set(key, String(value));
  });

  const query = search.toString();

  return query ? `?${query}` : "";
};

export const getPublicAuthor = (identifier, page) =>
  fetchPublicJson(
    `/authors/${encodeURIComponent(identifier)}${buildQuery({ page })}`
  );

export const getPublicAuthors = ({ q, page } = {}) =>
  fetchPublicJson(`/authors${buildQuery({ q, page })}`);

export const getPublishedPosts = ({ q, category, page, limit } = {}) =>
  fetchPublicJson(`/posts${buildQuery({ q, category, page, limit })}`);

export const getPublicArticle = (identifier) =>
  fetchPublicJson(`/articles/${encodeURIComponent(identifier)}`);

export const isNotFoundError = (error) => error?.status === 404;
