// ==========================================
// MÓDULO: RECRUTAMENTO E SELEÇÃO
// ==========================================

Table RecruitmentProcess {
  id uuid [pk]
  code varchar [unique, not null]
  title varchar [not null]
  description text
  status varchar [not null] // ex: open, in_progress, closed
  opened_at timestamp [not null]
  closed_at timestamp
}

Table Candidate {
  id uuid [pk]
  api_id int [unique, not null] // ID numérico compatível com a API da Fase 1
  full_name varchar [not null]
  email varchar [unique, not null]
  position varchar [not null]
  department varchar [not null]
  location varchar [not null]
  experience varchar [not null]
  created_at timestamp [not null]
  updated_at timestamp [not null]
}

Table CandidateEvaluation {
  id uuid [pk]
  recruitment_process_id uuid [not null, ref: > RecruitmentProcess.id]
  candidate_id uuid [not null, ref: > Candidate.id]
  evaluator_id uuid [ref: > Employee.id] // Opcional: colaborador que avaliou
  stage varchar [not null] // ex: screening, technical, cultural
  score decimal(5,2) [not null]
  status varchar [not null] // approved, pending, rejected
  feedback text
  evaluated_at timestamp [not null]
}

// ==========================================
// MÓDULO: ESTRUTURA ORGANIZACIONAL E PROJETOS
// ==========================================

Table Department {
  id uuid [pk]
  name varchar [unique, not null]
  cost_center varchar
  created_at timestamp [not null]
}

Table Employee {
  id uuid [pk]
  department_id uuid [not null, ref: > Department.id]
  full_name varchar [not null]
  email varchar [unique, not null]
  role varchar [not null]
  hire_date date [not null]
  status varchar [not null] // ex: active, on_leave, terminated
}

Table Project {
  id uuid [pk]
  name varchar [not null]
  description text
  status varchar [not null] // planning, active, delayed, completed
  start_date date [not null]
  end_date date
}

Table Allocation {
  id uuid [pk]
  employee_id uuid [not null, ref: > Employee.id]
  project_id uuid [not null, ref: > Project.id]
  role_in_project varchar
  allocation_percentage int [not null] // ex: 50, 100
  start_date date [not null]
  end_date date
}

// ==========================================
// MÓDULO: DESEMPENHO E COMPETÊNCIAS
// ==========================================

Table PerformanceReview {
  id uuid [pk]
  employee_id uuid [not null, ref: > Employee.id]
  reviewer_id uuid [ref: > Employee.id] // Opcional: gestor/par avaliador
  review_period varchar [not null] // ex: 2026-Q4
  overall_score decimal(5,2) [not null]
  comments text
  reviewed_at timestamp [not null]
}

Table Skill {
  id uuid [pk]
  name varchar [unique, not null]
  category varchar // ex: Hard Skill, Soft Skill, Language
}

Table EmployeeSkill {
  employee_id uuid [not null, ref: > Employee.id]
  skill_id uuid [not null, ref: > Skill.id]
  proficiency_level varchar [not null] // ex: beginner, intermediate, advanced, expert
  acquired_at date

  indexes {
    (employee_id, skill_id) [pk] // Chave primária composta para evitar duplicidade
  }
}
