"use client";

import StudioPanelState from "@/components/studio/StudioPanelState";
import StudioPostTable from "@/components/studio/StudioPostTable";
import useStudio from "@/hooks/useStudio";

const StudioPosts = () => {
  const { posts = [] } = useStudio();

  if (!posts.length) {
    return (
      <StudioPanelState
        title="No works yet"
        message="Your submitted writing will appear here."
      />
    );
  }

  return <StudioPostTable posts={posts} />;
};

export default StudioPosts;
