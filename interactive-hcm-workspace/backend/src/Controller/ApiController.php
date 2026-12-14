<?php

namespace App\Controller;

use App\Service\CandidateService;
use App\Service\KnowledgeService;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api')]
final class ApiController
{
    public function __construct(
        private readonly CandidateService $candidates,
        private readonly KnowledgeService $knowledge,
    ) {
    }

    #[Route('/candidates', methods: ['GET'])]
    public function listCandidates(): JsonResponse
    {
        return $this->success(['data' => $this->candidates->list()]);
    }

    #[Route('/candidates/{id}', methods: ['GET'])]
    public function getCandidate(string $id): JsonResponse
    {
        $data = $this->candidates->get($id);

        return $data === null
            ? $this->error(404, 'not_found', 'Candidato não encontrado.')
            : $this->success(['data' => $data]);
    }

    #[Route('/candidates', methods: ['POST'])]
    public function createCandidate(Request $request): JsonResponse
    {
        $data = $this->decodeBody($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        try {
            $result = $this->candidates->create($data);
        } catch (UniqueConstraintViolationException) {
            return $this->error(409, 'conflict', 'Já existe um candidato com esse e-mail.');
        }

        if (isset($result['errors'])) {
            return $this->error(422, 'validation_failed', 'Os dados enviados são inválidos.', $result['errors']);
        }

        return $this->success($result, 201);
    }

    #[Route('/candidates/{id}', methods: ['PATCH'])]
    public function updateCandidate(string $id, Request $request): JsonResponse
    {
        $data = $this->decodeBody($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        try {
            $result = $this->candidates->update($id, $data);
        } catch (UniqueConstraintViolationException) {
            return $this->error(409, 'conflict', 'Já existe um candidato com esse e-mail.');
        }

        if ($result === null) {
            return $this->error(404, 'not_found', 'Candidato não encontrado.');
        }
        if (isset($result['errors'])) {
            return $this->error(422, 'validation_failed', 'Os dados enviados são inválidos.', $result['errors']);
        }

        return $this->success($result);
    }

    #[Route('/employees', methods: ['GET'])]
    public function listEmployees(): JsonResponse
    {
        return $this->success(['data' => $this->knowledge->employees()]);
    }

    #[Route('/projects', methods: ['GET'])]
    public function listProjects(): JsonResponse
    {
        return $this->success(['data' => $this->knowledge->projects()]);
    }

    #[Route('/knowledge/project-performance-alerts', methods: ['GET'])]
    public function projectPerformanceAlerts(): JsonResponse
    {
        return $this->success(['data' => $this->knowledge->projectPerformanceAlerts()]);
    }

    #[Route('/knowledge/employee-skills', methods: ['GET'])]
    public function employeeSkills(): JsonResponse
    {
        return $this->success(['data' => $this->knowledge->employeeSkills()]);
    }

    #[Route('/knowledge/graph', methods: ['GET'])]
    public function knowledgeGraph(): JsonResponse
    {
        return $this->success(['data' => $this->knowledge->graph()]);
    }

    /** @return array<string, mixed>|JsonResponse */
    private function decodeBody(Request $request): array|JsonResponse
    {
        try {
            $decoded = json_decode($request->getContent(), false, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return $this->error(400, 'invalid_json', 'O corpo deve conter JSON válido.');
        }
        if (!$decoded instanceof \stdClass) {
            return $this->error(400, 'invalid_body', 'O corpo deve ser um objeto JSON.');
        }

        return get_object_vars($decoded);
    }

    private function success(array $body, int $status = 200): JsonResponse
    {
        return new JsonResponse($body, $status);
    }

    private function error(int $status, string $code, string $message, array $details = []): JsonResponse
    {
        return new JsonResponse([
            'error' => [
                'code' => $code,
                'message' => $message,
                'details' => $details,
            ],
        ], $status);
    }
}
