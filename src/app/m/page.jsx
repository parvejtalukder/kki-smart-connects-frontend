import { Suspense } from "react";
import MagazineFeed, {
  MagazineFeedSkeleton,
} from "@/components/home/MagazineFeed";
import { getPublicAuthors, getPublishedPosts } from "@/utils/publicApi";
import { parsePageNumber, readSearchValue } from "@/utils/publicAuthor";

export const metadata = {
  title: "KKI Magazine | KKI Smart Connects",
  description:
    "Poems, articles, stories, and essays published by verified Kavya Kishor International authors.",
};

const readCategoryValue = (value) => {
  const raw = Array.isArray(value) ? value[0] : value;

  return typeof raw === "string" ? raw.trim().slice(0, 50) : "";
};

const loadFeed = async ({ q, category, page }) => {
  try {
    return { data: await getPublishedPosts({ q, category, page }), error: "" };
  } catch (feedError) {
    return {
      data: null,
      error:
        feedError.message ||
        "The magazine is temporarily unavailable. Please try again in a moment.",
    };
  }
};

const loadAuthors = async () => {
  try {
    const data = await getPublicAuthors({ page: 1 });

    return data?.authors ?? [];
  } catch {
    return [];
  }
};

async function MagazineContent({ searchParams }) {
  const query = await searchParams;
  const q = readSearchValue(query?.q);
  const category = readCategoryValue(query?.category);
  const requestedPage = parsePageNumber(query?.page);

  const [first, authors] = await Promise.all([
    loadFeed({ q, category, page: requestedPage }),
    loadAuthors(),
  ]);

  if (first.error) {
    return (
      <MagazineFeed
        error={first.error}
        q={q}
        category={category}
        authors={authors}
      />
    );
  }

  const totalPages = Math.max(first.data?.pagination?.totalPages ?? 0, 1);
  const result =
    requestedPage > totalPages
      ? await loadFeed({ q, category, page: totalPages })
      : first;

  if (result.error) {
    return (
      <MagazineFeed
        error={result.error}
        q={q}
        category={category}
        authors={authors}
      />
    );
  }

  return (
    <MagazineFeed
      posts={result.data?.posts ?? []}
      categories={result.data?.categories ?? []}
      authors={authors}
      pagination={result.data?.pagination ?? null}
      q={q}
      category={category}
    />
  );
}

export default function MagazinePage({ searchParams }) {
  return (
    <Suspense fallback={<MagazineFeedSkeleton />}>
      <MagazineContent searchParams={searchParams} />
    </Suspense>
  );
}

