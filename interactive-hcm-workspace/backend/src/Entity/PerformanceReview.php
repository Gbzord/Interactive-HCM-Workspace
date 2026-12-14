<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'performance_review',
    indexes: [new ORM\Index(name: 'idx_review_employee', columns: ['employee_id'])],
)]
class PerformanceReview
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\ManyToOne(targetEntity: Employee::class)]
    #[ORM\JoinColumn(name: 'employee_id', nullable: false, onDelete: 'CASCADE')]
    private Employee $employee;

    #[ORM\ManyToOne(targetEntity: Employee::class)]
    #[ORM\JoinColumn(name: 'reviewer_id', nullable: true)]
    private ?Employee $reviewer = null;

    #[ORM\Column(name: 'review_period', length: 16)]
    private string $reviewPeriod;

    #[ORM\Column(name: 'overall_score', type: 'decimal', precision: 5, scale: 2)]
    private string $overallScore;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $comments = null;

    #[ORM\Column(name: 'reviewed_at')]
    private \DateTimeImmutable $reviewedAt;

    public function __construct(Employee $employee, string $reviewPeriod, float $overallScore)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->employee = $employee;
        $this->reviewPeriod = $reviewPeriod;
        $this->overallScore = number_format($overallScore, 2, '.', '');
        $this->reviewedAt = new \DateTimeImmutable();
    }

    public function getEmployee(): Employee { return $this->employee; }
}
