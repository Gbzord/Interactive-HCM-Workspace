import { afterEach, describe, expect, it, vi } from "vitest";
import { getCandidates } from "../src/services/candidateService";

const candidate = {
  id: 21,
  name: "Ana Martins",
  position: "Engenheira de Software",
  department: "Tecnologia",
  email: "ana@example.test",
  location: "São Paulo, SP",
  experience: "6 anos",
  score: 96,
  stage: "Entrevista final",
  status: "approved",
  processId: "001",
  updatedAt: "2026-12-08T15:40:00+00:00",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("candidateService HTTP integration", () => {
  it("uses the API and validates the existing candidate shape", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: [candidate] }), { status: 200 }),
      ),
    );

    await expect(getCandidates()).resolves.toEqual([candidate]);
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/candidates",
      { headers: { Accept: "application/json" } },
    );
  });

  it("surfaces API errors instead of silently substituting mock records", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 503 })),
    );

    await expect(getCandidates()).rejects.toThrow("Falha na API (503");
  });

  it("rejects malformed candidate payloads", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: [{ ...candidate, score: "96" }] }), {
          status: 200,
        }),
      ),
    );

    await expect(getCandidates()).rejects.toThrow(
      "A API retornou candidatos em um formato inválido.",
    );
  });
});
