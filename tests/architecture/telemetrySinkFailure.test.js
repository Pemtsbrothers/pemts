const assert = require("node:assert/strict");
const { test } = require("node:test");

const SamuelTelemetryObserver =
    require("../../src/samuel/telemetry/telemetryObserver");

function createExecutionEvent() {
    return {
        type: "execution.started",
        execution: {
            requestId: "req-telemetry-failure-test",
            traceId: "trace-telemetry-failure-test",
            executionId: "exec-telemetry-failure-test",
            provider: "test-provider",
            status: "running",
            startedAt: "2026-10-04T12:00:00.000Z",
            completedAt: null,
            durationMs: null
        }
    };
}

test(
    "telemetry sink failure does not prevent metrics collection",
    async () => {
        const sinkError =
            new Error("Telemetry sink unavailable.");

        let metricsRecordCalls = 0;

        const observer =
            new SamuelTelemetryObserver({
                sink: {
                    async write() {
                        throw sinkError;
                    }
                },
                metricsCollector: {
                    async record() {
                        metricsRecordCalls++;
                    }
                }
            });

        await assert.rejects(
            observer.observe(createExecutionEvent()),
            (error) => {
                assert.equal(error, sinkError);
                return true;
            }
        );

        assert.equal(
            metricsRecordCalls,
            1,
            "Metrics collection should still be attempted after a sink failure."
        );
    }
);

test(
    "metrics failure propagates after successful telemetry persistence",
    async () => {
        const metricsError =
            new Error("Metrics collector unavailable.");

        let sinkWriteCalls = 0;

        const observer =
            new SamuelTelemetryObserver({
                sink: {
                    async write(record) {
                        sinkWriteCalls++;
                        assert.ok(record);
                    }
                },
                metricsCollector: {
                    async record() {
                        throw metricsError;
                    }
                }
            });

        await assert.rejects(
            observer.observe(createExecutionEvent()),
            (error) => {
                assert.equal(error, metricsError);
                return true;
            }
        );

        assert.equal(
            sinkWriteCalls,
            1,
            "The sink should successfully be attempted before metrics collection."
        );
    }
);

test(
    "sink error takes precedence when both telemetry destinations fail",
    async () => {
        const sinkError =
            new Error("Telemetry sink unavailable.");

        const metricsError =
            new Error("Metrics collector unavailable.");

        let sinkWriteCalls = 0;
        let metricsRecordCalls = 0;

        const observer =
            new SamuelTelemetryObserver({
                sink: {
                    async write() {
                        sinkWriteCalls++;
                        throw sinkError;
                    }
                },
                metricsCollector: {
                    async record() {
                        metricsRecordCalls++;
                        throw metricsError;
                    }
                }
            });

        await assert.rejects(
            observer.observe(createExecutionEvent()),
            (error) => {
                assert.equal(
                    error,
                    sinkError,
                    "The original sink error should take precedence."
                );

                return true;
            }
        );

        assert.equal(
            sinkWriteCalls,
            1,
            "The sink should be attempted exactly once."
        );

        assert.equal(
            metricsRecordCalls,
            1,
            "Metrics collection should still be attempted exactly once."
        );
    }
);
