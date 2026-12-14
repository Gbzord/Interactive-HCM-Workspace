<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'candidate_evaluation',
    indexes: [
        new ORM\Index(name: 'idx_evaluation_candidate_date', columns: ['candidate_id', 'evaluated_at']),
        new ORM\Index(name: 'idx_evaluation_process', columns: ['recruitment_process_id']),
    ],
)]
class CandidateEvaluation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\ManyToOne(targetEntity: Candidate::class, inversedBy: 'evaluations')]
    #[ORM\JoinColumn(name: 'candidate_id', nullable: false, onDelete: 'CASCADE')]
    private Candidate $candidate;

    #[ORM\ManyToOne(targetEntity: RecruitmentProcess::class, inversedBy: 'evaluations')]
    #[ORM\JoinColumn(name: 'recruitment_process_id', nullable: false)]
    private RecruitmentProcess $process;

    #[ORM\ManyToOne(targetEntity: Employee::class)]
    #[ORM\JoinColumn(name: 'evaluator_id', nullable: true)]
    private ?Employee $evaluator = null;

    #[ORM\Column(length: 48)]
    private string $stage;

    #[ORM\Column(type: 'decimal', precision: 5, scale: 2)]
    private string $score;

    #[ORM\Column(length: 24)]
    private string $status;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $feedback = null;

    #[ORM\Column(name: 'evaluated_at', type: 'datetime_immutable', precision: 6)]
    private \DateTimeImmutable $evaluatedAt;

    public function __construct(
        Candidate $candidate,
        RecruitmentProcess $process,
        string $stage,
        float $score,
        string $status,
        ?Employee $evaluator = null,
    )
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->candidate = $candidate;
        $this->process = $process;
        $this->evaluator = $evaluator;
        $this->stage = $stage;
        $this->score = number_format($score, 2, '.', '');
        $this->status = $status;
        $this->evaluatedAt = new \DateTimeImmutable();
    }

    public function getId(): string { return $this->id; }
    public function getCandidate(): Candidate { return $this->candidate; }
    public function getProcess(): RecruitmentProcess { return $this->process; }
    public function getEvaluator(): ?Employee { return $this->evaluator; }
    public function getStage(): string { return $this->stage; }
    public function getScore(): float { return (float) $this->score; }
    public function getStatus(): string { return $this->status; }
    public function getEvaluatedAt(): \DateTimeImmutable { return $this->evaluatedAt; }

    public function update(array $fields): void
    {
        if (isset($fields['stage'])) { $this->stage = $fields['stage']; }
        if (isset($fields['score'])) { $this->score = number_format($fields['score'], 2, '.', ''); }
        if (isset($fields['status'])) { $this->status = $fields['status']; }
        $this->evaluatedAt = new \DateTimeImmutable();
    }
}
