<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261214100000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the initial HCM system-of-record schema.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("CREATE SEQUENCE candidate_api_id_seq START 1");
        $this->addSql("CREATE TABLE recruitment_process (id UUID NOT NULL, code VARCHAR(32) NOT NULL, title VARCHAR(160) NOT NULL, description TEXT DEFAULT NULL, status VARCHAR(24) NOT NULL, opened_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, closed_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE UNIQUE INDEX uniq_recruitment_process_code ON recruitment_process (code)");
        $this->addSql("CREATE TABLE candidate (id UUID NOT NULL, api_id INT NOT NULL, full_name VARCHAR(160) NOT NULL, email VARCHAR(180) NOT NULL, position VARCHAR(120) NOT NULL, department VARCHAR(120) NOT NULL, location VARCHAR(120) NOT NULL, experience VARCHAR(80) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(6) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE UNIQUE INDEX uniq_candidate_api_id ON candidate (api_id)");
        $this->addSql("CREATE UNIQUE INDEX uniq_candidate_email ON candidate (email)");
        $this->addSql("CREATE TABLE department (id UUID NOT NULL, name VARCHAR(120) NOT NULL, cost_center VARCHAR(32) DEFAULT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE UNIQUE INDEX uniq_department_name ON department (name)");
        $this->addSql("CREATE TABLE employee (id UUID NOT NULL, department_id UUID NOT NULL, full_name VARCHAR(160) NOT NULL, email VARCHAR(180) NOT NULL, role VARCHAR(120) NOT NULL, hire_date DATE NOT NULL, status VARCHAR(24) NOT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE UNIQUE INDEX uniq_employee_email ON employee (email)");
        $this->addSql("CREATE INDEX idx_employee_department ON employee (department_id)");
        $this->addSql("ALTER TABLE employee ADD CONSTRAINT fk_employee_department FOREIGN KEY (department_id) REFERENCES department (id) NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("CREATE TABLE project (id UUID NOT NULL, name VARCHAR(160) NOT NULL, description TEXT DEFAULT NULL, status VARCHAR(24) NOT NULL, start_date DATE NOT NULL, end_date DATE DEFAULT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE TABLE allocation (id UUID NOT NULL, employee_id UUID NOT NULL, project_id UUID NOT NULL, role_in_project VARCHAR(120) DEFAULT NULL, allocation_percentage INT NOT NULL, start_date DATE NOT NULL, end_date DATE DEFAULT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE INDEX idx_allocation_employee ON allocation (employee_id)");
        $this->addSql("CREATE INDEX idx_allocation_project ON allocation (project_id)");
        $this->addSql("ALTER TABLE allocation ADD CONSTRAINT fk_allocation_employee FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE allocation ADD CONSTRAINT fk_allocation_project FOREIGN KEY (project_id) REFERENCES project (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("CREATE TABLE skill (id UUID NOT NULL, name VARCHAR(100) NOT NULL, category VARCHAR(64) DEFAULT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE UNIQUE INDEX uniq_skill_name ON skill (name)");
        $this->addSql("CREATE TABLE employee_skill (employee_id UUID NOT NULL, skill_id UUID NOT NULL, proficiency_level VARCHAR(24) NOT NULL, acquired_at DATE DEFAULT NULL, PRIMARY KEY(employee_id, skill_id))");
        $this->addSql("ALTER TABLE employee_skill ADD CONSTRAINT fk_employee_skill_employee FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE employee_skill ADD CONSTRAINT fk_employee_skill_skill FOREIGN KEY (skill_id) REFERENCES skill (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("CREATE TABLE performance_review (id UUID NOT NULL, employee_id UUID NOT NULL, reviewer_id UUID DEFAULT NULL, review_period VARCHAR(16) NOT NULL, overall_score NUMERIC(5, 2) NOT NULL, comments TEXT DEFAULT NULL, reviewed_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE INDEX idx_review_employee ON performance_review (employee_id)");
        $this->addSql("ALTER TABLE performance_review ADD CONSTRAINT fk_review_employee FOREIGN KEY (employee_id) REFERENCES employee (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE performance_review ADD CONSTRAINT fk_review_reviewer FOREIGN KEY (reviewer_id) REFERENCES employee (id) NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("CREATE TABLE candidate_evaluation (id UUID NOT NULL, candidate_id UUID NOT NULL, recruitment_process_id UUID NOT NULL, evaluator_id UUID DEFAULT NULL, stage VARCHAR(48) NOT NULL, score NUMERIC(5, 2) NOT NULL, status VARCHAR(24) NOT NULL, feedback TEXT DEFAULT NULL, evaluated_at TIMESTAMP(6) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY(id))");
        $this->addSql("CREATE INDEX idx_evaluation_candidate_date ON candidate_evaluation (candidate_id, evaluated_at)");
        $this->addSql("CREATE INDEX idx_evaluation_process ON candidate_evaluation (recruitment_process_id)");
        $this->addSql("ALTER TABLE candidate_evaluation ADD CONSTRAINT fk_evaluation_candidate FOREIGN KEY (candidate_id) REFERENCES candidate (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE candidate_evaluation ADD CONSTRAINT fk_evaluation_process FOREIGN KEY (recruitment_process_id) REFERENCES recruitment_process (id) NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE candidate_evaluation ADD CONSTRAINT fk_evaluation_evaluator FOREIGN KEY (evaluator_id) REFERENCES employee (id) NOT DEFERRABLE INITIALLY IMMEDIATE");
        $this->addSql("ALTER TABLE allocation ADD CONSTRAINT chk_allocation_percentage CHECK (allocation_percentage BETWEEN 1 AND 100)");
        $this->addSql("ALTER TABLE candidate_evaluation ADD CONSTRAINT chk_candidate_score CHECK (score BETWEEN 0 AND 100)");
        $this->addSql("ALTER TABLE performance_review ADD CONSTRAINT chk_review_score CHECK (overall_score BETWEEN 0 AND 100)");
        $this->addSql("ALTER TABLE candidate_evaluation ADD CONSTRAINT chk_candidate_status CHECK (status IN ('approved', 'pending', 'rejected'))");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE candidate_evaluation');
        $this->addSql('DROP TABLE performance_review');
        $this->addSql('DROP TABLE employee_skill');
        $this->addSql('DROP TABLE skill');
        $this->addSql('DROP TABLE allocation');
        $this->addSql('DROP TABLE project');
        $this->addSql('DROP TABLE employee');
        $this->addSql('DROP TABLE department');
        $this->addSql('DROP TABLE candidate');
        $this->addSql('DROP TABLE recruitment_process');
        $this->addSql('DROP SEQUENCE candidate_api_id_seq');
    }
}
