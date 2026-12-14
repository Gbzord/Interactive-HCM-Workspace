<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(
    name: 'skill',
    uniqueConstraints: [new ORM\UniqueConstraint(name: 'uniq_skill_name', columns: ['name'])],
)]
class Skill
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    private string $id;

    #[ORM\Column(length: 100)]
    private string $name;

    #[ORM\Column(length: 64, nullable: true)]
    private ?string $category = null;

    public function __construct(string $name, ?string $category = null)
    {
        $this->id = Uuid::v4()->toRfc4122();
        $this->name = $name;
        $this->category = $category;
    }

    public function getId(): string { return $this->id; }
    public function getName(): string { return $this->name; }
}
