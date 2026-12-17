"use client";

import { useCallback, useEffect, useState } from "react";
import apiFetch from "@/utils/apiFetch";

const useApplicationStatus = (enabled) => {
  const url = enabled ? "/author/application-status" : null;
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState({
    key: null,
    data: null,
    error: "",
    status: 0,
  });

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
          setResult({ key: currentKey, data, error: "", status: 200 });
        }
      } catch (requestError) {
        if (!cancelled) {
          setResult({
            key: currentKey,
            data: null,
            error: requestError.message || "Could not load your application.",
            status: requestError.status ?? 0,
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
    status: url ? result.status : 0,
    reload,
  };
};

export default useApplicationStatus;
