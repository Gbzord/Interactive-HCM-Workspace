<?php

namespace App\Service;

use App\Entity\Candidate;
use App\Entity\CandidateEvaluation;
use App\Entity\RecruitmentProcess;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Validator\Constraint;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class CandidateService
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly ValidatorInterface $validator,
    ) {
    }

    /** @return list<array<string, mixed>> */
    public function list(): array
    {
        $candidates = $this->entityManager->getRepository(Candidate::class)->findBy([], ['createdAt' => 'DESC']);

        return array_map(fn (Candidate $candidate) => $this->serialize($candidate), $candidates);
    }

    /** @return array<string, mixed>|null */
    public function get(string $id): ?array
    {
        $candidate = $this->entityManager->getRepository(Candidate::class)->findOneBy(['apiId' => (int) $id]);

        return $candidate instanceof Candidate ? $this->serialize($candidate) : null;
    }

    /** @return array{data: array<string, mixed>}|array{errors: array<string, string>} */
    public function create(array $data): array
    {
        $errors = $this->validatePayload($data, true);
        if ($errors !== []) {
            return ['errors' => $errors];
        }

        $process = $this->findProcess($data['processId']);
        if ($process === null) {
            return ['errors' => ['processId' => 'O processo seletivo informado não existe.']];
        }

        $apiId = (int) $this->entityManager->getConnection()->fetchOne("SELECT nextval('candidate_api_id_seq')");
        $candidate = new Candidate(
            $apiId,
            $data['name'],
            $data['email'],
            $data['position'],
            $data['department'],
            $data['location'],
            $data['experience'],
        );
        $evaluation = $this->newEvaluation($candidate, $process, $data);
        $candidate->addEvaluation($evaluation);

        $this->entityManager->persist($candidate);
        $this->entityManager->persist($evaluation);
        $this->entityManager->flush();

        return ['data' => $this->serialize($candidate)];
    }

    /** @return array{data: array<string, mixed>}|array{errors: array<string, string>}|null */
    public function update(string $id, array $data): ?array
    {
        $candidate = $this->entityManager->getRepository(Candidate::class)->findOneBy(['apiId' => (int) $id]);
        if (!$candidate instanceof Candidate) {
            return null;
        }

        $errors = $this->validatePayload($data, false);
        if ($errors !== []) {
            return ['errors' => $errors];
        }
        if ($data === []) {
            return ['errors' => ['body' => 'Informe ao menos um campo para atualizar.']];
        }

        $evaluation = $this->latestEvaluation($candidate);
        $process = isset($data['processId']) ? $this->findProcess($data['processId']) : null;
        if (isset($data['processId']) && $process === null) {
            return ['errors' => ['processId' => 'O processo seletivo informado não existe.']];
        }

        if ($evaluation === null && $process === null) {
            return ['errors' => ['processId' => 'Não foi possível determinar o processo seletivo do candidato.']];
        }

        $candidate->updateProfile($data);
        if ($evaluation === null || ($process !== null && $evaluation->getProcess()->getId() !== $process->getId())) {
            $targetProcess = $process ?? $evaluation?->getProcess();
            if ($targetProcess === null) {
                return ['errors' => ['processId' => 'Não foi possível determinar o processo seletivo do candidato.']];
            }
            $evaluationData = array_merge([
                'stage' => $evaluation?->getStage() ?? 'Triagem',
                'score' => $evaluation?->getScore() ?? 0,
                'status' => $evaluation?->getStatus() ?? 'pending',
            ], $data);
            $evaluation = $this->newEvaluation($candidate, $targetProcess, $evaluationData);
            $candidate->addEvaluation($evaluation);
            $this->entityManager->persist($evaluation);
        } elseif (array_intersect(['stage', 'score', 'status'], array_keys($data)) !== []) {
            $evaluation->update($data);
        }

        $this->entityManager->flush();

        return ['data' => $this->serialize($candidate)];
    }

    /** @return array<string, string> */
    public function validatePayload(array $data, bool $create): array
    {
        $stringRules = static fn (Constraint ...$rules): Assert\Sequentially => new Assert\Sequentially([
            new Assert\Type('string'),
            ...$rules,
        ]);
        $constraints = [
            'name' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 160)),
            'email' => $stringRules(new Assert\NotBlank(), new Assert\Email(), new Assert\Length(max: 180)),
            'position' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 120)),
            'department' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 120)),
            'location' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 120)),
            'experience' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 80)),
            'score' => new Assert\Sequentially([
                new Assert\Type(['integer', 'float']),
                new Assert\Range(min: 0, max: 100),
            ]),
            'stage' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 48)),
            'status' => $stringRules(new Assert\Choice(['approved', 'pending', 'rejected'])),
            'processId' => $stringRules(new Assert\NotBlank(), new Assert\Length(max: 32)),
        ];
        $fields = [];
        foreach ($constraints as $field => $rules) {
            $fields[$field] = $create || in_array($field, array_keys($data), true)
                ? new Assert\Required($rules)
                : new Assert\Optional($rules);
        }
        $violations = $this->validator->validate($data, new Assert\Collection(fields: $fields, allowExtraFields: false));
        $errors = [];
        foreach ($violations as $violation) {
            $path = trim((string) $violation->getPropertyPath(), '[]');
            $errors[$path !== '' ? $path : 'body'] = $violation->getMessage();
        }

        return $errors;
    }

    private function findProcess(string $code): ?RecruitmentProcess
    {
        $process = $this->entityManager->getRepository(RecruitmentProcess::class)->findOneBy(['code' => $code]);

        return $process instanceof RecruitmentProcess ? $process : null;
    }

    private function latestEvaluation(Candidate $candidate): ?CandidateEvaluation
    {
        $latest = null;
        foreach ($candidate->getEvaluations() as $evaluation) {
            if ($latest === null || $evaluation->getEvaluatedAt() > $latest->getEvaluatedAt()) {
                $latest = $evaluation;
            }
        }

        return $latest;
    }

    private function newEvaluation(Candidate $candidate, RecruitmentProcess $process, array $data): CandidateEvaluation
    {
        return new CandidateEvaluation(
            $candidate,
            $process,
            $data['stage'] ?? 'Triagem',
            (float) ($data['score'] ?? 0),
            $data['status'] ?? 'pending',
        );
    }

    /** @return array<string, mixed> */
    private function serialize(Candidate $candidate): array
    {
        $evaluation = $this->latestEvaluation($candidate);
        $updatedAt = $candidate->getUpdatedAt();
        if ($evaluation !== null && $evaluation->getEvaluatedAt() > $updatedAt) {
            $updatedAt = $evaluation->getEvaluatedAt();
        }

        return [
            'id' => $candidate->getApiId(),
            'name' => $candidate->getName(),
            'position' => $candidate->getPosition(),
            'department' => $candidate->getDepartment(),
            'email' => $candidate->getEmail(),
            'location' => $candidate->getLocation(),
            'experience' => $candidate->getExperience(),
            'score' => $evaluation instanceof CandidateEvaluation ? $evaluation->getScore() : 0,
            'stage' => $evaluation instanceof CandidateEvaluation ? $evaluation->getStage() : 'Triagem',
            'status' => $evaluation instanceof CandidateEvaluation ? $evaluation->getStatus() : 'pending',
            'processId' => $evaluation instanceof CandidateEvaluation ? $evaluation->getProcess()->getCode() : '',
            'updatedAt' => $updatedAt->format(\DateTimeInterface::ATOM),
        ];
    }
}
