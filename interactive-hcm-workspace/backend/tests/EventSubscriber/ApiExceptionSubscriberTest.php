<?php

namespace App\Tests\EventSubscriber;

use App\EventSubscriber\ApiExceptionSubscriber;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;
use Symfony\Component\HttpKernel\KernelInterface;

final class ApiExceptionSubscriberTest extends TestCase
{
    public function testInternalApiErrorsAreLoggedAndSanitized(): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::once())->method('error');
        $event = new ExceptionEvent(
            $this->createMock(KernelInterface::class),
            Request::create('/api/candidates'),
            HttpKernelInterface::MAIN_REQUEST,
            new \RuntimeException('sensitive database detail'),
        );

        (new ApiExceptionSubscriber($logger))($event);

        self::assertSame(500, $event->getResponse()?->getStatusCode());
        self::assertStringNotContainsString('sensitive database detail', (string) $event->getResponse()?->getContent());
    }

    public function testNonApiErrorsAreLeftForTheDefaultHandler(): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::never())->method('error');
        $event = new ExceptionEvent(
            $this->createMock(KernelInterface::class),
            Request::create('/dashboard'),
            HttpKernelInterface::MAIN_REQUEST,
            new \RuntimeException('page error'),
        );

        (new ApiExceptionSubscriber($logger))($event);

        self::assertNull($event->getResponse());
    }
}
