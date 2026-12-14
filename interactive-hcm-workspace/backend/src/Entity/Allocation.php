<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'allocation',
    indexes: [
        new ORM\Index(name: 'idx_allocation_employee', columns: ['employee_id']),
        new ORM\Index(name: 'idx_allocation_project', columns: ['project_id']),
    ],
)]
class Allocation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\ManyToOne(targetEntity: Employee::class)]
    #[ORM\JoinColumn(name: 'employee_id', nullable: false, onDelete: 'CASCADE')]
    private Employee $employee;

    #[ORM\ManyToOne(targetEntity: Project::class)]
    #[ORM\JoinColumn(name: 'project_id', nullable: false, onDelete: 'CASCADE')]
    private Project $project;

    #[ORM\Column(name: 'role_in_project', length: 120, nullable: true)]
    private ?string $roleInProject = null;

    #[ORM\Column(name: 'allocation_percentage')]
    private int $allocationPercentage;

    #[ORM\Column(name: 'start_date', type: 'date_immutable')]
    private \DateTimeImmutable $startDate;

    #[ORM\Column(name: 'end_date', type: 'date_immutable', nullable: true)]
    private ?\DateTimeImmutable $endDate = null;

    public function __construct(Employee $employee, Project $project, int $allocationPercentage, \DateTimeImmutable $startDate)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->employee = $employee;
        $this->project = $project;
        $this->allocationPercentage = $allocationPercentage;
        $this->startDate = $startDate;
    }

    public function getId(): string { return $this->id; }
    public function getEmployee(): Employee { return $this->employee; }
    public function getProject(): Project { return $this->project; }
}
