<?php

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'recruitment_process',
    uniqueConstraints: [new ORM\UniqueConstraint(name: 'uniq_recruitment_process_code', columns: ['code'])],
)]
class RecruitmentProcess
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\Column(length: 32)]
    private string $code;

    #[ORM\Column(length: 160)]
    private string $title;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $description = null;

    #[ORM\Column(length: 24)]
    private string $status;

    #[ORM\Column(name: 'opened_at')]
    private \DateTimeImmutable $openedAt;

    #[ORM\Column(name: 'closed_at', nullable: true)]
    private ?\DateTimeImmutable $closedAt = null;

    /** @var Collection<int, CandidateEvaluation> */
    #[ORM\OneToMany(mappedBy: 'process', targetEntity: CandidateEvaluation::class)]
    private Collection $evaluations;

    public function __construct(string $code, string $title, string $status = 'open', ?string $description = null)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->code = $code;
        $this->title = $title;
        $this->description = $description;
        $this->status = $status;
        $this->openedAt = new \DateTimeImmutable();
        $this->evaluations = new ArrayCollection();
    }

    public function getId(): string { return $this->id; }
    public function getCode(): string { return $this->code; }
    public function getTitle(): string { return $this->title; }
    public function getDescription(): ?string { return $this->description; }
    public function getStatus(): string { return $this->status; }
    public function getOpenedAt(): \DateTimeImmutable { return $this->openedAt; }
    public function getClosedAt(): ?\DateTimeImmutable { return $this->closedAt; }

    public function setStatus(string $status): void { $this->status = $status; }
}
