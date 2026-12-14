import { useCallback, useEffect, useState } from "react";

interface ApiResource<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useApiResource<T>(load: () => Promise<T>): ApiResource<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadResource() {
      setLoading(true);
      setError(null);
      try {
        const result = await load();
        if (active) {
          setData(result);
        }
      } catch (caughtError) {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Não foi possível carregar os dados.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadResource();
    return () => {
      active = false;
    };
  }, [load, requestNumber]);

  const retry = useCallback(() => {
    setRequestNumber((previous) => previous + 1);
  }, []);

  return { data, loading, error, retry };
}
