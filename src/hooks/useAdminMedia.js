"use client";

import useAdminResource from "@/hooks/useAdminResource";
import { MEDIA_PAGE_SIZE, buildMediaUrl } from "@/utils/media";

const useAdminMedia = ({
  q = "",
  format = "",
  page = 1,
  limit = MEDIA_PAGE_SIZE,
} = {}) => {
  const url = buildMediaUrl({ q, format, page, limit });
  const resource = useAdminResource(url);

  return {
    url,
    media: resource.data?.media ?? [],
    pagination: resource.data?.pagination ?? null,
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
  };
};

export default useAdminMedia;
