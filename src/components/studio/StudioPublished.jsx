"use client";

import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioPostTable from "@/components/studio/StudioPostTable";
import useStudio from "@/hooks/useStudio";

const StudioPublished = () => {
  const { posts = [] } = useStudio();
  const published = posts.filter((post) => post.status === "published");

  if (!published.length) {
    return (
      <StudioPanelState
        title="No published works yet"
        message="Works appear here after the editorial team publishes them. Drafts stay private in My Posts."
      />
    );
  }

  return <StudioPostTable posts={published} showFilters={false} />;
};

export default StudioPublished;
