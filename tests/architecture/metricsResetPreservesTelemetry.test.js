const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelInMemoryTelemetrySink =
    require("../../src/samuel/telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../../src/samuel/metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../../src/samuel/telemetry/inMemoryTelemetryService");

test(
    "telemetry metrics reset preserves historical telemetry records",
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
                    "req-reset-history-test",

                traceId:
                    "trace-reset-history-test",

                executionId:
                    "exec-reset-history-test",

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
                    "req-reset-history-test",

                traceId:
                    "trace-reset-history-test",

                executionId:
                    "exec-reset-history-test",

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
            await telemetryService.findByExecutionId(
                "exec-reset-history-test"
            );

        assert.equal(
            beforeReset.length,
            2
        );

        await telemetryService.resetMetrics();

        const afterReset =
            await telemetryService.findByExecutionId(
                "exec-reset-history-test"
            );

        assert.equal(
            afterReset.length,
            2
        );

        assert.equal(
            afterReset[0].executionId,
            "exec-reset-history-test"
        );

        assert.equal(
            afterReset[1].executionId,
            "exec-reset-history-test"
        );

        const metrics =
            await telemetryService.getMetrics();

        assert.equal(
            metrics.totalExecutions,
            0
        );

        assert.equal(
            metrics.totalDurationMs,
            0
        );

    }
);
