<?php

namespace App\EventSubscriber;

use Psr\Log\LoggerInterface;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\KernelEvents;

#[AsEventListener(event: KernelEvents::EXCEPTION)]
final class ApiExceptionSubscriber
{
    public function __construct(private readonly LoggerInterface $logger)
    {
    }

    public function __invoke(ExceptionEvent $event): void
    {
        $request = $event->getRequest();
        if (!str_starts_with($request->getPathInfo(), '/api/')) {
            return;
        }

        $exception = $event->getThrowable();
        $status = $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;
        if ($status >= 500) {
            $this->logger->error('Unhandled API exception.', ['exception' => $exception]);
        }

        $event->setResponse(new JsonResponse([
            'error' => [
                'code' => $status >= 500 ? 'internal_error' : 'request_failed',
                'message' => $status >= 500 ? 'Ocorreu um erro interno.' : 'A solicitação não pôde ser concluída.',
                'details' => [],
            ],
        ], $status));
    }
}
