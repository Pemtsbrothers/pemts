const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelInMemoryTelemetrySink =
    require("../../src/samuel/telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../../src/samuel/metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../../src/samuel/telemetry/inMemoryTelemetryService");

test(
    "telemetry preserves execution correlation across request trace and execution identifiers",
    async () => {

        const sink =
            new SamuelInMemoryTelemetrySink();

        const metricsCollector =
            new SamuelInMemoryMetricsCollector();

        const telemetryService =
            new SamuelInMemoryTelemetryService({

                sink,

                metricsCollector

            });

        const execution = {

            requestId:
                "req-test",

            traceId:
                "trace-test",

            executionId:
                "exec-test",

            provider:
                "test-provider",

            model:
                null,

            status:
                "completed",

            startedAt:
                "2026-09-25T12:00:00.000Z",

            completedAt:
                "2026-09-25T12:00:10.000Z",

            durationMs:
                10000

        };

        const event = {

            type:
                "execution.completed",

            execution,

            error:
                null,

            occurredAt:
                "2026-09-25T12:00:10.000Z"

        };

        await telemetryService.record(
            event
        );

        const byRequest =
            await telemetryService.findByRequestId(
                execution.requestId
            );

        const byTrace =
            await telemetryService.findByTraceId(
                execution.traceId
            );

        const byExecution =
            await telemetryService.findByExecutionId(
                execution.executionId
            );

        assert.equal(
            byRequest.length,
            1
        );

        assert.equal(
            byTrace.length,
            1
        );

        assert.equal(
            byExecution.length,
            1
        );

        assert.equal(
            byRequest[0].requestId,
            execution.requestId
        );

        assert.equal(
            byRequest[0].traceId,
            execution.traceId
        );

        assert.equal(
            byRequest[0].executionId,
            execution.executionId
        );

        assert.equal(
            byTrace[0].executionId,
            byRequest[0].executionId
        );

        assert.equal(
            byExecution[0].executionId,
            byRequest[0].executionId
        );

    }
);
