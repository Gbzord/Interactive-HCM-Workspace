<?php

namespace App\Tests\Service;

use App\Service\CandidateService;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Validator\Validation;

final class CandidateServiceTest extends TestCase
{
    public function testCreateAcceptsTheExistingCandidateContract(): void
    {
        $service = new CandidateService(
            $this->createMock(EntityManagerInterface::class),
            Validation::createValidator(),
        );

        $errors = $service->validatePayload([
            'name' => 'Ana Martins',
            'email' => 'ana@example.test',
            'position' => 'Engineer',
            'department' => 'Technology',
            'location' => 'Remote',
            'experience' => '6 years',
            'score' => 96,
            'stage' => 'Final interview',
            'status' => 'approved',
            'processId' => '001',
        ], true);

        self::assertSame([], $errors);
    }

    public function testPatchRejectsWrongFieldTypesAndUnsupportedStatuses(): void
    {
        $service = new CandidateService(
            $this->createMock(EntityManagerInterface::class),
            Validation::createValidator(),
        );

        $errors = $service->validatePayload([
            'name' => 42,
            'score' => '96',
            'status' => 'hired',
        ], false);

        self::assertArrayHasKey('name', $errors);
        self::assertArrayHasKey('score', $errors);
        self::assertArrayHasKey('status', $errors);
    }

    public function testPatchRejectsUnknownFields(): void
    {
        $service = new CandidateService(
            $this->createMock(EntityManagerInterface::class),
            Validation::createValidator(),
        );

        $errors = $service->validatePayload(['unknown' => 'value'], false);

        self::assertArrayHasKey('unknown', $errors);
    }
}
