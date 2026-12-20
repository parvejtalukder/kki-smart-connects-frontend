import { Suspense } from "react";
import Hero from "@/components/home/Hero";
import LatestPosts from "@/components/home/LatestPosts";
import Founder from "@/components/home/Founder";
import FaqAccordion from "@/components/home/FaqAccordion";
import KKILoader from "@/components/KKILoader";
import { getPublishedPosts } from "@/utils/publicApi";

const LATEST_POSTS_LIMIT = 3;

const LatestPostsSection = async () => {
  let posts = [];
  let error = "";

  try {
    const data = await getPublishedPosts({ limit: LATEST_POSTS_LIMIT });
    posts = data?.posts ?? [];
  } catch (err) {
    error = err.message;
  }

  return <LatestPosts posts={posts} error={error} />;
};

export default function Home() {
  return (
    <div>
      <Hero />

      <Suspense
        fallback={
          <div className="border-t border-paper-100 bg-paper-50/60 py-16 sm:py-20">
            <KKILoader
              variant="inline"
              size={48}
              label="Loading latest from KKI Magazine"
              message="Loading latest works..."
            />
          </div>
        }
      >
        <LatestPostsSection />
      </Suspense>

      <Founder />
      <FaqAccordion />
    </div>
  );
}