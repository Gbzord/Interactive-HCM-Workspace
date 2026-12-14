<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'employee_skill')]
class EmployeeSkill
{
    #[ORM\Id]
    #[ORM\ManyToOne(targetEntity: Employee::class)]
    #[ORM\JoinColumn(name: 'employee_id', nullable: false, onDelete: 'CASCADE')]
    private Employee $employee;

    #[ORM\Id]
    #[ORM\ManyToOne(targetEntity: Skill::class)]
    #[ORM\JoinColumn(name: 'skill_id', nullable: false, onDelete: 'CASCADE')]
    private Skill $skill;

    #[ORM\Column(name: 'proficiency_level', length: 24)]
    private string $proficiencyLevel;

    #[ORM\Column(name: 'acquired_at', type: 'date_immutable', nullable: true)]
    private ?\DateTimeImmutable $acquiredAt = null;

    public function __construct(Employee $employee, Skill $skill, string $proficiencyLevel)
    {
        $this->employee = $employee;
        $this->skill = $skill;
        $this->proficiencyLevel = $proficiencyLevel;
    }

    public function getEmployee(): Employee { return $this->employee; }
    public function getSkill(): Skill { return $this->skill; }
    public function getProficiencyLevel(): string { return $this->proficiencyLevel; }
}
