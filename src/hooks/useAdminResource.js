"use client";

import { useCallback, useEffect, useState } from "react";
import apiFetch from "@/utils/apiFetch";

const useAdminResource = (url) => {
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: "" });

  const requestKey = url ? `${url}|${reloadToken}` : null;
  const loading = Boolean(url) && result.key !== requestKey;

  useEffect(() => {
    if (!url) return undefined;

    let cancelled = false;
    const currentKey = `${url}|${reloadToken}`;

    const run = async () => {
      try {
        const data = await apiFetch(url);

        if (!cancelled) {
          setResult({ key: currentKey, data, error: "" });
        }
      } catch (requestError) {
        if (!cancelled) {
          setResult({
            key: currentKey,
            data: null,
            error: requestError.message || "Could not load this information.",
          });
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [url, reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((value) => value + 1);
  }, []);

  return {
    data: url ? result.data : null,
    loading,
    error: url ? result.error : "",
    reload,
  };
};

export default useAdminResource;

