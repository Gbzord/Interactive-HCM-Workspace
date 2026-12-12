import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(
  new URL("../src/utils/candidateHelpers.ts", import.meta.url),
  "utf8",
);
const compiledSource = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const helpers = await import(
  `data:text/javascript;base64,${Buffer.from(compiledSource).toString("base64")}`
);

function makeCandidate(id, name, score, status, position = "Analista") {
  return {
    id,
    name,
    position,
    department: "Pessoas",
    email: `${id}@example.test`,
    location: "Remoto",
    experience: "3 anos",
    score,
    stage: "Triagem",
    status,
    processId: "001",
    updatedAt: "2026-12-01T10:00:00.000Z",
  };
}

test("combines accent-insensitive text search with status filtering", () => {
  const candidates = [
    makeCandidate(1, "João Silva", 88, "approved", "Engenheiro"),
    makeCandidate(2, "Ana Costa", 91, "pending", "Analista"),
    makeCandidate(3, "Joana Lima", 75, "pending", "Engenheira"),
  ];

  const result = helpers.filterAndSortCandidates(
    candidates,
    "joao",
    "approved",
    "default",
  );

  assert.deepEqual(result.map((candidate) => candidate.id), [1]);
});

test("sorts scores without mutating the source array", () => {
  const candidates = [
    makeCandidate(1, "Ana Costa", 72, "pending"),
    makeCandidate(2, "João Silva", 96, "approved"),
    makeCandidate(3, "Caio Lima", 84, "rejected"),
  ];

  const descending = helpers.filterAndSortCandidates(
    candidates,
    "",
    "all",
    "score-desc",
  );
  const ascending = helpers.filterAndSortCandidates(
    candidates,
    "",
    "all",
    "score-asc",
  );

  assert.deepEqual(descending.map((candidate) => candidate.score), [96, 84, 72]);
  assert.deepEqual(ascending.map((candidate) => candidate.score), [72, 84, 96]);
  assert.deepEqual(candidates.map((candidate) => candidate.id), [1, 2, 3]);
});

test("interprets top-candidate requests with a process identifier", () => {
  assert.deepEqual(
    helpers.interpretCandidateRequest(
      "Mostre os cinco candidatos com maiores pontuações do processo seletivo 001",
    ),
    { type: "top", limit: 5, processId: "001" },
  );
});

test("routes status and reset commands and marks unsupported requests", () => {
  assert.deepEqual(helpers.interpretCandidateRequest("candidatos pendentes"), {
    type: "status",
    status: "pending",
  });
  assert.deepEqual(helpers.interpretCandidateRequest("mostrar aprovados"), {
    type: "status",
    status: "approved",
  });
  assert.deepEqual(helpers.interpretCandidateRequest("limpar filtros"), {
    type: "all",
  });
  assert.deepEqual(helpers.interpretCandidateRequest("agende uma reunião"), {
    type: "unknown",
  });
});
