import type {
  Employee,
  EmployeeSkill,
  KnowledgeGraph,
  Project,
  ProjectPerformanceAlert,
} from "../types/knowledge";

export const employees: Employee[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    name: "Alex Silva",
    email: "alex.silva@example.test",
    role: "Engineering Manager",
    department: "Tecnologia",
    status: "active",
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    name: "Beatriz Costa",
    email: "beatriz.costa@example.test",
    role: "Data Analyst",
    department: "Dados",
    status: "active",
  },
  {
    id: "30000000-0000-4000-8000-000000000003",
    name: "Caio Mendes",
    email: "caio.mendes@example.test",
    role: "People Partner",
    department: "Pessoas",
    status: "active",
  },
  {
    id: "30000000-0000-4000-8000-000000000004",
    name: "Daniela Rocha",
    email: "daniela.rocha@example.test",
    role: "Product Manager",
    department: "Produto",
    status: "active",
  },
];

export const projects: Project[] = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    name: "Project Alpha",
    description: "Projeto demonstrativo com risco de cronograma.",
    status: "delayed",
    startDate: "2026-02-01",
    endDate: "2026-10-31",
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    name: "Project Beta",
    description: "Modernização demonstrativa da plataforma.",
    status: "active",
    startDate: "2026-06-01",
    endDate: "2027-03-31",
  },
  {
    id: "40000000-0000-4000-8000-000000000003",
    name: "Project Gamma",
    description: "Projeto demonstrativo com risco de cronograma.",
    status: "delayed",
    startDate: "2026-04-15",
    endDate: "2026-11-30",
  },
];

export const projectPerformanceAlerts: ProjectPerformanceAlert[] = [
  {
    projectId: projects[0].id,
    projectName: projects[0].name,
    status: "delayed",
    employees: [employees[0], employees[1]].map(({ id, name }) => ({ id, name })),
  },
  {
    projectId: projects[2].id,
    projectName: projects[2].name,
    status: "delayed",
    employees: [{ id: employees[3].id, name: employees[3].name }],
  },
];

export const employeeSkills: EmployeeSkill[] = [
  {
    employeeId: employees[0].id,
    employeeName: employees[0].name,
    skillId: "60000000-0000-4000-8000-000000000001",
    skill: "PHP",
    proficiency: "expert",
  },
  {
    employeeId: employees[0].id,
    employeeName: employees[0].name,
    skillId: "60000000-0000-4000-8000-000000000002",
    skill: "PostgreSQL",
    proficiency: "advanced",
  },
  {
    employeeId: employees[1].id,
    employeeName: employees[1].name,
    skillId: "60000000-0000-4000-8000-000000000003",
    skill: "Data analysis",
    proficiency: "advanced",
  },
  {
    employeeId: employees[2].id,
    employeeName: employees[2].name,
    skillId: "60000000-0000-4000-8000-000000000004",
    skill: "People analytics",
    proficiency: "intermediate",
  },
  {
    employeeId: employees[3].id,
    employeeName: employees[3].name,
    skillId: "60000000-0000-4000-8000-000000000005",
    skill: "Product strategy",
    proficiency: "advanced",
  },
];

const departmentNodes = [
  ["20000000-0000-4000-8000-000000000001", "Tecnologia"],
  ["20000000-0000-4000-8000-000000000002", "Dados"],
  ["20000000-0000-4000-8000-000000000003", "Pessoas"],
  ["20000000-0000-4000-8000-000000000004", "Produto"],
] as const;

const allocationDefinitions = [
  [employees[0], projects[0], "Technical lead", 50],
  [employees[1], projects[0], "Data analyst", 50],
  [employees[0], projects[1], "Technical lead", 50],
  [employees[3], projects[2], "Product lead", 60],
] as const;

const entityKey = (entity: string, id: string) => `${entity.toLowerCase()}:${id}`;

const nodes: KnowledgeGraph["nodes"] = [
  ...departmentNodes.map(([id, label]) => ({
    id: entityKey("Department", id),
    entity_type: "Department",
    label,
  })),
  ...employees.map((employee) => ({
    id: entityKey("Employee", employee.id),
    entity_type: "Employee",
    label: employee.name,
    role: employee.role,
    status: employee.status,
  })),
  ...projects.map((project) => ({
    id: entityKey("Project", project.id),
    entity_type: "Project",
    label: project.name,
    status: project.status,
  })),
  ...employeeSkills
    .filter((skill, index, list) => list.findIndex((item) => item.skillId === skill.skillId) === index)
    .map((skill) => ({
      id: entityKey("Skill", skill.skillId),
      entity_type: "Skill",
      label: skill.skill,
    })),
  ...allocationDefinitions.map(([employee, project, role, percentage], index) => ({
    id: entityKey("Allocation", `mock-${index + 1}`),
    entity_type: "Allocation",
    label: role,
    percentage,
    employeeId: employee.id,
    projectId: project.id,
  })),
];

const edges: KnowledgeGraph["edges"] = [
  ...employees.map((employee) => {
    const departmentId = departmentNodes.find(([, name]) => name === employee.department)?.[0];
    return {
      source: entityKey("Employee", employee.id),
      target: entityKey("Department", departmentId ?? ""),
      relation: "belongsTo",
    };
  }),
  ...employeeSkills.map((skill) => ({
    source: entityKey("Employee", skill.employeeId),
    target: entityKey("Skill", skill.skillId),
    relation: "hasSkill",
    proficiency: skill.proficiency,
  })),
  ...allocationDefinitions.flatMap(([employee, project], index) => {
    const allocationId = entityKey("Allocation", `mock-${index + 1}`);
    return [
      {
        source: entityKey("Employee", employee.id),
        target: allocationId,
        relation: "hasAllocation",
      },
      {
        source: allocationId,
        target: entityKey("Project", project.id),
        relation: "allocationForProject",
      },
      {
        source: entityKey("Employee", employee.id),
        target: entityKey("Project", project.id),
        relation: "allocatedTo",
      },
    ];
  }),
];

export const knowledgeGraph: KnowledgeGraph = { nodes, edges };
