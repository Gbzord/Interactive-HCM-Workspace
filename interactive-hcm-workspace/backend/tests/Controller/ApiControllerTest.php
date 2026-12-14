<?php

namespace App\Tests\Controller;

use App\Controller\ApiController;
use App\Service\CandidateService;
use App\Service\KnowledgeService;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;

final class ApiControllerTest extends TestCase
{
    public function testCandidateListUsesDataEnvelope(): void
    {
        $candidates = $this->createMock(CandidateService::class);
        $candidates->expects(self::once())->method('list')->willReturn([['id' => 1]]);

        $response = (new ApiController($candidates, $this->createMock(KnowledgeService::class)))->listCandidates();

        self::assertSame(200, $response->getStatusCode());
        self::assertSame(['data' => [['id' => 1]]], json_decode((string) $response->getContent(), true));
    }

    public function testKnowledgeGraphUsesDataEnvelope(): void
    {
        $knowledge = $this->createMock(KnowledgeService::class);
        $knowledge->expects(self::once())
            ->method('graph')
            ->willReturn(['nodes' => [['id' => 'employee:1']], 'edges' => []]);

        $response = (new ApiController($this->createMock(CandidateService::class), $knowledge))->knowledgeGraph();

        self::assertSame(200, $response->getStatusCode());
        self::assertSame(
            ['data' => ['nodes' => [['id' => 'employee:1']], 'edges' => []]],
            json_decode((string) $response->getContent(), true),
        );
    }

    public function testMalformedCandidateJsonReturnsBadRequest(): void
    {
        $candidates = $this->createMock(CandidateService::class);
        $candidates->expects(self::never())->method('create');
        $request = Request::create(
            '/api/candidates',
            'POST',
            server: ['CONTENT_TYPE' => 'application/json'],
            content: '{',
        );

        $response = (new ApiController($candidates, $this->createMock(KnowledgeService::class)))->createCandidate($request);

        self::assertSame(400, $response->getStatusCode());
        self::assertSame('invalid_json', json_decode((string) $response->getContent(), true)['error']['code']);
    }

    public function testEmptyJsonObjectReachesFieldValidation(): void
    {
        $candidates = $this->createMock(CandidateService::class);
        $candidates->expects(self::once())
            ->method('create')
            ->with([])
            ->willReturn(['errors' => ['name' => 'This value should not be blank.']]);
        $request = Request::create(
            '/api/candidates',
            'POST',
            server: ['CONTENT_TYPE' => 'application/json'],
            content: '{}',
        );

        $response = (new ApiController($candidates, $this->createMock(KnowledgeService::class)))->createCandidate($request);

        self::assertSame(422, $response->getStatusCode());
    }

    public function testUnknownCandidateReturnsNotFound(): void
    {
        $candidates = $this->createMock(CandidateService::class);
        $candidates->expects(self::once())->method('get')->with('999')->willReturn(null);

        $response = (new ApiController($candidates, $this->createMock(KnowledgeService::class)))->getCandidate('999');

        self::assertSame(404, $response->getStatusCode());
    }
}
