import { useCallback, useEffect, useState } from "react";
import type { Candidate } from "../types/candidate";
import { getCandidates } from "../services/candidateService";

interface UseCandidatesResult {
  data: Candidate[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useCandidates(): UseCandidatesResult {
  const [data, setData] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCandidates() {
      setLoading(true);
      setError(null);

      try {
        const result = await getCandidates();
        if (active) {
          setData(result);
        }
      } catch (caughtError) {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Não foi possível carregar os candidatos.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCandidates();

    return () => {
      active = false;
    };
  }, [requestNumber]);

  const retry = useCallback(() => {
    setRequestNumber((previous) => previous + 1);
  }, []);

  return { data, loading, error, retry };
}