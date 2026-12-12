import type { Candidate, CandidateStatus } from "../types/candidate";

export type CandidateSortOrder = "default" | "score-desc" | "score-asc";
export type CandidateStatusFilter = CandidateStatus | "all";

export type CandidateIntent =
  | { type: "top"; limit: number; processId: string | null }
  | { type: "status"; status: CandidateStatus }
  | { type: "all" }
  | { type: "unknown" };

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function filterAndSortCandidates(
  candidates: Candidate[],
  search: string,
  status: CandidateStatusFilter,
  sortOrder: CandidateSortOrder,
): Candidate[] {
  const normalizedSearch = normalizeText(search);
  const filtered = candidates.filter((candidate) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      normalizeText(
        `${candidate.name} ${candidate.position} ${candidate.department}`,
      ).includes(normalizedSearch);
    const matchesStatus = status === "all" || candidate.status === status;

    return matchesSearch && matchesStatus;
  });

  if (sortOrder === "default") {
    return filtered;
  }

  return filtered.sort((first, second) =>
    sortOrder === "score-desc"
      ? second.score - first.score
      : first.score - second.score,
  );
}

export function interpretCandidateRequest(message: string): CandidateIntent {
  const normalized = normalizeText(message);
  const processMatch = normalized.match(
    /\b(?:processo(?:\s+seletivo)?|process)\s*#?\s*(\d{3})\b/,
  );

  if (
    /\b(?:top|melhores?|maiores?|maior pontuacao|ranking|rank)\b/.test(
      normalized,
    )
  ) {
    const countMatch = normalized.match(/\b(\d{1,2})\b/);
    const requestedCount = countMatch ? Number(countMatch[1]) : 5;

    return {
      type: "top",
      limit: Math.min(Math.max(requestedCount, 1), 20),
      processId: processMatch?.[1] ?? null,
    };
  }

  const statusKeywords: Array<[RegExp, CandidateStatus]> = [
    [/\b(?:aprovad[oa]s?|approved)\b/, "approved"],
    [/\b(?:pendentes?|pending)\b/, "pending"],
    [/\b(?:rejeitad[oa]s?|reprovad[oa]s?|rejected)\b/, "rejected"],
  ];

  const requestedStatus = statusKeywords.find(([pattern]) =>
    pattern.test(normalized),
  );

  if (requestedStatus) {
    return { type: "status", status: requestedStatus[1] };
  }

  if (/\b(?:todos?|todas?|all|limpar filtros)\b/.test(normalized)) {
    return { type: "all" };
  }

  return { type: "unknown" };
}

export function getStatusLabel(status: CandidateStatus): string {
  const labels: Record<CandidateStatus, string> = {
    approved: "Aprovado",
    pending: "Pendente",
    rejected: "Reprovado",
  };

  return labels[status];
}