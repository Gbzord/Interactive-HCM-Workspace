export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  startDate: string;
  endDate: string | null;
}

export interface ProjectPerformanceAlert {
  projectId: string;
  projectName: string;
  status: string;
  employees: Array<{ id: string; name: string }>;
}

export interface EmployeeSkill {
  employeeId: string;
  employeeName: string;
  skillId: string;
  skill: string;
  proficiency: string;
}

export interface GraphNode {
  id: string;
  entity_type: string;
  label: string;
  [attribute: string]: string | number | boolean;
}

export interface GraphEdge {
  source: string;
  target: string;
  relation: string;
  [attribute: string]: string | number | boolean;
}

export interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
