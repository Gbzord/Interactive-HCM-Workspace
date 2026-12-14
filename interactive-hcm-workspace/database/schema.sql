-- Schema reference for the initial Doctrine migration:
-- backend/migrations/Version20261214100000.php is the authoritative schema source.
CREATE SEQUENCE candidate_api_id_seq START 1;

CREATE TABLE recruitment_process (
    id UUID PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    description TEXT,
    status VARCHAR(24) NOT NULL,
    opened_at TIMESTAMP NOT NULL,
    closed_at TIMESTAMP
);

CREATE TABLE candidate (
    id UUID PRIMARY KEY,
    api_id INTEGER NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    position VARCHAR(120) NOT NULL,
    department VARCHAR(120) NOT NULL,
    location VARCHAR(120) NOT NULL,
    experience VARCHAR(80) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL
);

CREATE TABLE department (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    cost_center VARCHAR(32),
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE employee (
    id UUID PRIMARY KEY,
    department_id UUID NOT NULL REFERENCES department(id),
    full_name VARCHAR(160) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    role VARCHAR(120) NOT NULL,
    hire_date DATE NOT NULL,
    status VARCHAR(24) NOT NULL
);
CREATE INDEX idx_employee_department ON employee (department_id);

CREATE TABLE project (
    id UUID PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    description TEXT,
    status VARCHAR(24) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE
);

CREATE TABLE allocation (
    id UUID PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES employee(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    role_in_project VARCHAR(120),
    allocation_percentage INTEGER NOT NULL CHECK (allocation_percentage BETWEEN 1 AND 100),
    start_date DATE NOT NULL,
    end_date DATE
);
CREATE INDEX idx_allocation_employee ON allocation (employee_id);
CREATE INDEX idx_allocation_project ON allocation (project_id);

CREATE TABLE skill (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(64)
);

CREATE TABLE employee_skill (
    employee_id UUID NOT NULL REFERENCES employee(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skill(id) ON DELETE CASCADE,
    proficiency_level VARCHAR(24) NOT NULL,
    acquired_at DATE,
    PRIMARY KEY (employee_id, skill_id)
);

CREATE TABLE performance_review (
    id UUID PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES employee(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES employee(id),
    review_period VARCHAR(16) NOT NULL,
    overall_score NUMERIC(5, 2) NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
    comments TEXT,
    reviewed_at TIMESTAMP NOT NULL
);
CREATE INDEX idx_review_employee ON performance_review (employee_id);

CREATE TABLE candidate_evaluation (
    id UUID PRIMARY KEY,
    candidate_id UUID NOT NULL REFERENCES candidate(id) ON DELETE CASCADE,
    recruitment_process_id UUID NOT NULL REFERENCES recruitment_process(id),
    evaluator_id UUID REFERENCES employee(id),
    stage VARCHAR(48) NOT NULL,
    score NUMERIC(5, 2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    status VARCHAR(24) NOT NULL CHECK (status IN ('approved', 'pending', 'rejected')),
    feedback TEXT,
    evaluated_at TIMESTAMP(6) NOT NULL
);
CREATE INDEX idx_evaluation_candidate_date ON candidate_evaluation (candidate_id, evaluated_at);
CREATE INDEX idx_evaluation_process ON candidate_evaluation (recruitment_process_id);