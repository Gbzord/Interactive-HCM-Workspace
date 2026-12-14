import { candidates } from "../mocks/candidates";
import type { Candidate } from "../types/candidate";
import { apiGet } from "./api/httpClient";

const MOCK_API_DELAY_MS = 350;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCandidate(value: unknown): value is Candidate {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.position === "string" &&
    typeof value.department === "string" &&
    typeof value.email === "string" &&
    typeof value.location === "string" &&
    typeof value.experience === "string" &&
    typeof value.score === "number" &&
    typeof value.stage === "string" &&
    (value.status === "approved" ||
      value.status === "pending" ||
      value.status === "rejected") &&
    typeof value.processId === "string" &&
    typeof value.updatedAt === "string"
  );
}

export async function getCandidates(): Promise<Candidate[]> {
  if (import.meta.env.VITE_API_BASE_URL) {
    const response = await apiGet("/api/candidates");
    if (
      !isRecord(response) ||
      !Array.isArray(response.data) ||
      !response.data.every(isCandidate)
    ) {
      throw new Error("A API retornou candidatos em um formato inválido.");
    }

    return response.data;
  }

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, MOCK_API_DELAY_MS);
  });

  return candidates.map((candidate) => ({ ...candidate }));
}
