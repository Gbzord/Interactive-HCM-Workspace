<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'department',
    uniqueConstraints: [new ORM\UniqueConstraint(name: 'uniq_department_name', columns: ['name'])],
)]
class Department
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\Column(length: 120)]
    private string $name;

    #[ORM\Column(name: 'cost_center', length: 32, nullable: true)]
    private ?string $costCenter = null;

    #[ORM\Column(name: 'created_at')]
    private \DateTimeImmutable $createdAt;

    public function __construct(string $name, ?string $costCenter = null)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->name = $name;
        $this->costCenter = $costCenter;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): string { return $this->id; }
    public function getName(): string { return $this->name; }
}
