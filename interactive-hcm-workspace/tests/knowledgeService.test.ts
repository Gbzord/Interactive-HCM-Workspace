import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getEmployees,
  getKnowledgeGraph,
  getProjects,
} from "../src/services/knowledgeService";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("knowledgeService", () => {
  it("loads employee records from the configured API", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    const employee = {
      id: "employee-1",
      name: "Alex Silva",
      email: "alex@example.test",
      role: "Manager",
      department: "Tecnologia",
      status: "active",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: [employee] }), { status: 200 }),
      ),
    );

    await expect(getEmployees()).resolves.toEqual([employee]);
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/employees",
      { headers: { Accept: "application/json" } },
    );
  });

  it("validates graph node and edge collections", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({
          data: {
            nodes: [{ id: "employee:1", entity_type: "Employee", label: "Alex" }],
            edges: [{ source: "employee:1", target: "department:1", relation: "belongsTo" }],
          },
        }), { status: 200 }),
      ),
    );

    await expect(getKnowledgeGraph()).resolves.toEqual({
      nodes: [{ id: "employee:1", entity_type: "Employee", label: "Alex" }],
      edges: [{ source: "employee:1", target: "department:1", relation: "belongsTo" }],
    });
  });

  it("surfaces API errors without substituting mock projects", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "http://localhost:8000");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 503 })));

    await expect(getProjects()).rejects.toThrow("Falha na API (503");
  });

  it("uses synthetic relationships when no API URL is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");

    const graph = await getKnowledgeGraph();

    expect(graph.nodes.some((node) => node.entity_type === "Employee")).toBe(true);
    expect(graph.edges.some((edge) => edge.relation === "hasSkill")).toBe(true);
  });
});
