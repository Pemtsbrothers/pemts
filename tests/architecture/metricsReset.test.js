const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelInMemoryTelemetrySink =
    require("../../src/samuel/telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../../src/samuel/metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../../src/samuel/telemetry/inMemoryTelemetryService");

test(
    "telemetry metrics reset returns the service to a clean baseline",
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

        await telemetryService.record({

            type:
                "execution.started",

            execution: {

                requestId:
                    "req-reset-test",

                traceId:
                    "trace-reset-test",

                executionId:
                    "exec-reset-test",

                provider:
                    "test-provider",

                status:
                    "running",

                startedAt:
                    "2026-09-25T12:00:00.000Z",

                completedAt:
                    null,

                durationMs:
                    null

            }

        });

        await telemetryService.record({

            type:
                "execution.completed",

            execution: {

                requestId:
                    "req-reset-test",

                traceId:
                    "trace-reset-test",

                executionId:
                    "exec-reset-test",

                provider:
                    "test-provider",

                status:
                    "completed",

                startedAt:
                    "2026-09-25T12:00:00.000Z",

                completedAt:
                    "2026-09-25T12:00:01.000Z",

                durationMs:
                    1000

            }

        });

        const beforeReset =
            await telemetryService.getMetrics();

        assert.equal(
            beforeReset.executionsStarted,
            1
        );

        assert.equal(
            beforeReset.executionsCompleted,
            1
        );

        assert.equal(
            beforeReset.totalExecutions,
            1
        );

        assert.equal(
            beforeReset.totalDurationMs,
            1000
        );

        await telemetryService.resetMetrics();

        const afterReset =
            await telemetryService.getMetrics();

        assert.equal(
            afterReset.executionsStarted,
            0
        );

        assert.equal(
            afterReset.executionsCompleted,
            0
        );

        assert.equal(
            afterReset.executionsFailed,
            0
        );

        assert.equal(
            afterReset.totalExecutions,
            0
        );

        assert.equal(
            afterReset.totalDurationMs,
            0
        );

        assert.equal(
            afterReset.averageDurationMs,
            0
        );

    }
);
