import {
  employees as mockEmployees,
  employeeSkills as mockEmployeeSkills,
  knowledgeGraph as mockKnowledgeGraph,
  projects as mockProjects,
  projectPerformanceAlerts as mockProjectPerformanceAlerts,
} from "../mocks/knowledge";
import type {
  Employee,
  EmployeeSkill,
  GraphEdge,
  GraphNode,
  KnowledgeGraph,
  Project,
  ProjectPerformanceAlert,
} from "../types/knowledge";
import { apiGet } from "./api/httpClient";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEmployee(value: unknown): value is Employee {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.role === "string" &&
    typeof value.department === "string" &&
    typeof value.status === "string"
  );
}

function isProject(value: unknown): value is Project {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    typeof value.status === "string" &&
    typeof value.startDate === "string" &&
    (typeof value.endDate === "string" || value.endDate === null)
  );
}

function isProjectAlert(value: unknown): value is ProjectPerformanceAlert {
  return (
    isRecord(value) &&
    typeof value.projectId === "string" &&
    typeof value.projectName === "string" &&
    typeof value.status === "string" &&
    Array.isArray(value.employees) &&
    value.employees.every(
      (employee) =>
        isRecord(employee) &&
        typeof employee.id === "string" &&
        typeof employee.name === "string",
    )
  );
}

function isEmployeeSkill(value: unknown): value is EmployeeSkill {
  return (
    isRecord(value) &&
    typeof value.employeeId === "string" &&
    typeof value.employeeName === "string" &&
    typeof value.skillId === "string" &&
    typeof value.skill === "string" &&
    typeof value.proficiency === "string"
  );
}

function isGraphNode(value: unknown): value is GraphNode {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.entity_type === "string" &&
    typeof value.label === "string"
  );
}

function isGraphEdge(value: unknown): value is GraphEdge {
  return (
    isRecord(value) &&
    typeof value.source === "string" &&
    typeof value.target === "string" &&
    typeof value.relation === "string"
  );
}

async function getCollection<T>(
  endpoint: string,
  isItem: (value: unknown) => value is T,
  invalidMessage: string,
): Promise<T[]> {
  const response = await apiGet(endpoint);
  if (
    !isRecord(response) ||
    !Array.isArray(response.data) ||
    !response.data.every(isItem)
  ) {
    throw new Error(invalidMessage);
  }
  return response.data;
}

export async function getEmployees(): Promise<Employee[]> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return mockEmployees.map((employee) => ({ ...employee }));
  }
  return getCollection("/api/employees", isEmployee, "A API retornou colaboradores em formato inválido.");
}

export async function getProjects(): Promise<Project[]> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return mockProjects.map((project) => ({ ...project }));
  }
  return getCollection("/api/projects", isProject, "A API retornou projetos em formato inválido.");
}

export async function getProjectPerformanceAlerts(): Promise<ProjectPerformanceAlert[]> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return mockProjectPerformanceAlerts.map((alert) => ({
      ...alert,
      employees: alert.employees.map((employee) => ({ ...employee })),
    }));
  }
  return getCollection(
    "/api/knowledge/project-performance-alerts",
    isProjectAlert,
    "A API retornou alertas de projeto em formato inválido.",
  );
}

export async function getEmployeeSkills(): Promise<EmployeeSkill[]> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return mockEmployeeSkills.map((skill) => ({ ...skill }));
  }
  return getCollection(
    "/api/knowledge/employee-skills",
    isEmployeeSkill,
    "A API retornou competências em formato inválido.",
  );
}

export async function getKnowledgeGraph(): Promise<KnowledgeGraph> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    return {
      nodes: mockKnowledgeGraph.nodes.map((node) => ({ ...node })),
      edges: mockKnowledgeGraph.edges.map((edge) => ({ ...edge })),
    };
  }

  const response = await apiGet("/api/knowledge/graph");
  if (
    !isRecord(response) ||
    !isRecord(response.data) ||
    !Array.isArray(response.data.nodes) ||
    !response.data.nodes.every(isGraphNode) ||
    !Array.isArray(response.data.edges) ||
    !response.data.edges.every(isGraphEdge)
  ) {
    throw new Error("A API retornou o grafo em formato inválido.");
  }
  return { nodes: response.data.nodes, edges: response.data.edges };
}
