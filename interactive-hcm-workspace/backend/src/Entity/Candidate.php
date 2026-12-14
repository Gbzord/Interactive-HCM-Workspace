<?php

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'candidate',
    uniqueConstraints: [
        new ORM\UniqueConstraint(name: 'uniq_candidate_api_id', columns: ['api_id']),
        new ORM\UniqueConstraint(name: 'uniq_candidate_email', columns: ['email']),
    ],
)]
class Candidate
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\Column(name: 'api_id', type: 'integer')]
    private int $apiId;

    #[ORM\Column(name: 'full_name', length: 160)]
    private string $name;

    #[ORM\Column(length: 180)]
    private string $email;

    #[ORM\Column(length: 120)]
    private string $position;

    #[ORM\Column(length: 120)]
    private string $department;

    #[ORM\Column(length: 120)]
    private string $location;

    #[ORM\Column(length: 80)]
    private string $experience;

    #[ORM\Column(name: 'created_at')]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(name: 'updated_at', type: 'datetime_immutable', precision: 6)]
    private \DateTimeImmutable $updatedAt;

    /** @var Collection<int, CandidateEvaluation> */
    #[ORM\OneToMany(mappedBy: 'candidate', targetEntity: CandidateEvaluation::class, cascade: ['persist'], orphanRemoval: true)]
    #[ORM\OrderBy(['evaluatedAt' => 'DESC'])]
    private Collection $evaluations;

    public function __construct(int $apiId, string $name, string $email, string $position, string $department, string $location, string $experience)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->apiId = $apiId;
        $this->name = $name;
        $this->email = $email;
        $this->position = $position;
        $this->department = $department;
        $this->location = $location;
        $this->experience = $experience;
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = $this->createdAt;
        $this->evaluations = new ArrayCollection();
    }

    public function getId(): string { return $this->id; }
    public function getApiId(): int { return $this->apiId; }
    public function getName(): string { return $this->name; }
    public function getEmail(): string { return $this->email; }
    public function getPosition(): string { return $this->position; }
    public function getDepartment(): string { return $this->department; }
    public function getLocation(): string { return $this->location; }
    public function getExperience(): string { return $this->experience; }
    public function getCreatedAt(): \DateTimeImmutable { return $this->createdAt; }
    public function getUpdatedAt(): \DateTimeImmutable { return $this->updatedAt; }
    /** @return Collection<int, CandidateEvaluation> */
    public function getEvaluations(): Collection { return $this->evaluations; }

    public function addEvaluation(CandidateEvaluation $evaluation): void
    {
        if (!$this->evaluations->contains($evaluation)) {
            $this->evaluations->add($evaluation);
        }
    }

    public function updateProfile(array $fields): void
    {
        foreach (['name', 'email', 'position', 'department', 'location', 'experience'] as $field) {
            if (array_key_exists($field, $fields)) {
                $this->$field = $fields[$field];
            }
        }
        $this->updatedAt = new \DateTimeImmutable();
    }
}
