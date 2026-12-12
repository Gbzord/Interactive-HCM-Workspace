import { candidates } from "../mocks/candidates";
import type { Candidate } from "../types/candidate";

const MOCK_API_DELAY_MS = 350;

export async function getCandidates(): Promise<Candidate[]> {
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, MOCK_API_DELAY_MS);
  });

  return candidates.map((candidate) => ({ ...candidate }));
}
