"use client";

import { useCallback, useEffect, useState } from "react";
import apiFetch from "@/utils/apiFetch";
import { buildAdminUrl } from "@/utils/admin";

const countUrl = (path, params = {}) =>
  buildAdminUrl(path, { ...params, page: 1, limit: 1 });

const useAdminCounts = () => {
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState({ token: -1, counts: null, error: "" });

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const [
          applications,
          submitted,
          underReview,
          approved,
          rejected,
          verifiedAuthors,
          unverifiedAuthors,
          publishedPosts,
          draftPosts,
          pendingPosts,
        ] = await Promise.all([
          apiFetch(countUrl("/admin/applications")),
          apiFetch(countUrl("/admin/applications", { status: "submitted" })),
          apiFetch(countUrl("/admin/applications", { status: "under_review" })),
          apiFetch(countUrl("/admin/applications", { status: "approved" })),
          apiFetch(countUrl("/admin/applications", { status: "rejected" })),
          apiFetch(countUrl("/admin/authors", { verified: "true" })),
          apiFetch(countUrl("/admin/authors", { verified: "false" })),
          apiFetch(countUrl("/admin/posts", { status: "published" })),
          apiFetch(countUrl("/admin/posts", { status: "draft" })),
          apiFetch(countUrl("/admin/posts", { status: "pending" })),
        ]);

        if (cancelled) return;

        setState({
          token: reloadToken,
          error: "",
          counts: {
            applications: applications?.pagination?.total ?? 0,
            submitted: submitted?.pagination?.total ?? 0,
            underReview: underReview?.pagination?.total ?? 0,
            approved: approved?.pagination?.total ?? 0,
            rejected: rejected?.pagination?.total ?? 0,
            verifiedAuthors: verifiedAuthors?.pagination?.total ?? 0,
            unverifiedAuthors: unverifiedAuthors?.pagination?.total ?? 0,
            publishedPosts: publishedPosts?.pagination?.total ?? 0,
            draftPosts: draftPosts?.pagination?.total ?? 0,
            pendingPosts: pendingPosts?.pagination?.total ?? 0,
          },
        });
      } catch (requestError) {
        if (cancelled) return;

        setState({
          token: reloadToken,
          counts: null,
          error: requestError.message || "Could not load the dashboard summary.",
        });
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((value) => value + 1);
  }, []);

  return {
    counts: state.counts,
    loading: state.token !== reloadToken,
    error: state.error,
    reload,
  };
};

export default useAdminCounts;

