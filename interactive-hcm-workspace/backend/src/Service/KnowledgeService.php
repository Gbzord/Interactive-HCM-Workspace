<?php

namespace App\Service;

use App\Entity\Allocation;
use App\Entity\Employee;
use App\Entity\EmployeeSkill;
use App\Entity\Project;
use Doctrine\ORM\EntityManagerInterface;

class KnowledgeService
{
    public function __construct(private readonly EntityManagerInterface $entityManager)
    {
    }

    /** @return list<array<string, mixed>> */
    public function employees(): array
    {
        return array_map(static fn (Employee $employee) => [
            'id' => $employee->getId(),
            'name' => $employee->getName(),
            'email' => $employee->getEmail(),
            'role' => $employee->getRole(),
            'department' => $employee->getDepartment()->getName(),
            'status' => $employee->getStatus(),
        ], $this->entityManager->getRepository(Employee::class)->findBy([], ['name' => 'ASC']));
    }

    /** @return list<array<string, mixed>> */
    public function projects(): array
    {
        return array_map(static fn (Project $project) => [
            'id' => $project->getId(),
            'name' => $project->getName(),
            'description' => $project->getDescription(),
            'status' => $project->getStatus(),
            'startDate' => $project->getStartDate()->format('Y-m-d'),
            'endDate' => $project->getEndDate()?->format('Y-m-d'),
        ], $this->entityManager->getRepository(Project::class)->findBy([], ['name' => 'ASC']));
    }

    /** @return list<array<string, mixed>> */
    public function projectPerformanceAlerts(): array
    {
        $projects = $this->entityManager->getRepository(Project::class)->findBy(['status' => 'delayed'], ['name' => 'ASC']);

        return array_map(function (Project $project): array {
            $allocations = $this->entityManager->getRepository(Allocation::class)->findBy(['project' => $project]);
            $employees = array_map(static fn (Allocation $allocation) => [
                'id' => $allocation->getEmployee()->getId(),
                'name' => $allocation->getEmployee()->getName(),
            ], $allocations);

            return [
                'projectId' => $project->getId(),
                'projectName' => $project->getName(),
                'status' => $project->getStatus(),
                'employees' => $employees,
            ];
        }, $projects);
    }

    /** @return list<array<string, mixed>> */
    public function employeeSkills(): array
    {
        return array_map(static fn (EmployeeSkill $employeeSkill) => [
            'employeeId' => $employeeSkill->getEmployee()->getId(),
            'employeeName' => $employeeSkill->getEmployee()->getName(),
            'skillId' => $employeeSkill->getSkill()->getId(),
            'skill' => $employeeSkill->getSkill()->getName(),
            'proficiency' => $employeeSkill->getProficiencyLevel(),
        ], $this->entityManager->getRepository(EmployeeSkill::class)->findAll());
    }

    /** @return array{nodes: list<array<string, mixed>>, edges: list<array<string, mixed>>} */
    public function graph(): array
    {
        $connection = $this->entityManager->getConnection();
        $nodes = [];
        $edges = [];

        $addNode = static function (string $type, string $id, string $label, array $attributes = []) use (&$nodes): void {
            $nodes[] = ['id' => strtolower($type).':'.$id, 'entity_type' => $type, 'label' => $label] + $attributes;
        };
        $addEdge = static function (string $source, string $target, string $relation, array $attributes = []) use (&$edges): void {
            $edges[] = ['source' => $source, 'target' => $target, 'relation' => $relation] + $attributes;
        };
        $key = static fn (string $type, string $id): string => strtolower($type).':'.$id;

        foreach ($connection->fetchAllAssociative('SELECT id, name FROM department') as $row) {
            $addNode('Department', $row['id'], $row['name']);
        }
        foreach ($connection->fetchAllAssociative('SELECT id, department_id, full_name, role, status FROM employee') as $row) {
            $employeeId = $key('Employee', $row['id']);
            $departmentId = $key('Department', $row['department_id']);
            $addNode('Employee', $row['id'], $row['full_name'], ['role' => $row['role'], 'status' => $row['status']]);
            $addEdge($employeeId, $departmentId, 'belongsTo');
        }
        foreach ($connection->fetchAllAssociative('SELECT id, name, status FROM project') as $row) {
            $addNode('Project', $row['id'], $row['name'], ['status' => $row['status']]);
        }
        foreach ($connection->fetchAllAssociative('SELECT id, employee_id, project_id, role_in_project, allocation_percentage FROM allocation') as $row) {
            $employeeId = $key('Employee', $row['employee_id']);
            $projectId = $key('Project', $row['project_id']);
            $allocationId = $key('Allocation', $row['id']);
            $addNode('Allocation', $row['id'], $row['role_in_project'] ?: 'Project allocation', [
                'percentage' => (int) $row['allocation_percentage'],
            ]);
            $addEdge($employeeId, $allocationId, 'hasAllocation');
            $addEdge($allocationId, $projectId, 'allocationForProject');
            $addEdge($employeeId, $projectId, 'allocatedTo');
        }
        foreach ($connection->fetchAllAssociative('SELECT id, name FROM skill') as $row) {
            $addNode('Skill', $row['id'], $row['name']);
        }
        foreach ($connection->fetchAllAssociative('SELECT employee_id, skill_id, proficiency_level FROM employee_skill') as $row) {
            $addEdge(
                $key('Employee', $row['employee_id']),
                $key('Skill', $row['skill_id']),
                'hasSkill',
                ['proficiency' => $row['proficiency_level']],
            );
        }
        foreach ($connection->fetchAllAssociative('SELECT id, employee_id, review_period, overall_score FROM performance_review') as $row) {
            $reviewId = $key('PerformanceReview', $row['id']);
            $addNode('PerformanceReview', $row['id'], $row['review_period'], ['score' => (float) $row['overall_score']]);
            $addEdge($key('Employee', $row['employee_id']), $reviewId, 'hasReview');
        }
        foreach ($connection->fetchAllAssociative('SELECT id, full_name, email FROM candidate') as $row) {
            $addNode('Candidate', $row['id'], $row['full_name'], ['email' => $row['email']]);
        }
        foreach ($connection->fetchAllAssociative('SELECT id, code, title FROM recruitment_process') as $row) {
            $addNode('RecruitmentProcess', $row['id'], $row['title'], ['code' => $row['code']]);
        }
        foreach ($connection->fetchAllAssociative('SELECT id, candidate_id, recruitment_process_id, stage, score, status FROM candidate_evaluation') as $row) {
            $candidateId = $key('Candidate', $row['candidate_id']);
            $processId = $key('RecruitmentProcess', $row['recruitment_process_id']);
            $evaluationId = $key('CandidateEvaluation', $row['id']);
            $addNode('CandidateEvaluation', $row['id'], $row['stage'], [
                'score' => (float) $row['score'],
                'status' => $row['status'],
            ]);
            $addEdge($candidateId, $evaluationId, 'evaluatedIn');
            $addEdge($evaluationId, $candidateId, 'evaluatesCandidate');
            $addEdge($evaluationId, $processId, 'evaluatesProcess');
            $addEdge($candidateId, $processId, 'participatesIn');
        }

        return ['nodes' => $nodes, 'edges' => $edges];
    }
}
