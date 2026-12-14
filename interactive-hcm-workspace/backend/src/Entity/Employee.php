<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'employee',
    uniqueConstraints: [new ORM\UniqueConstraint(name: 'uniq_employee_email', columns: ['email'])],
    indexes: [new ORM\Index(name: 'idx_employee_department', columns: ['department_id'])],
)]
class Employee
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\ManyToOne(targetEntity: Department::class)]
    #[ORM\JoinColumn(name: 'department_id', nullable: false)]
    private Department $department;

    #[ORM\Column(name: 'full_name', length: 160)]
    private string $name;

    #[ORM\Column(length: 180)]
    private string $email;

    #[ORM\Column(length: 120)]
    private string $role;

    #[ORM\Column(name: 'hire_date', type: 'date_immutable')]
    private \DateTimeImmutable $hireDate;

    #[ORM\Column(length: 24)]
    private string $status;

    public function __construct(Department $department, string $name, string $email, string $role, \DateTimeImmutable $hireDate, string $status = 'active')
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->department = $department;
        $this->name = $name;
        $this->email = $email;
        $this->role = $role;
        $this->hireDate = $hireDate;
        $this->status = $status;
    }

    public function getId(): string { return $this->id; }
    public function getDepartment(): Department { return $this->department; }
    public function getName(): string { return $this->name; }
    public function getEmail(): string { return $this->email; }
    public function getRole(): string { return $this->role; }
    public function getStatus(): string { return $this->status; }
}
