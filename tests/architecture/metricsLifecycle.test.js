const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelInMemoryMetricsCollector =
    require("../../src/samuel/metrics/inMemoryMetricsCollector");

test(
    "metrics preserve execution lifecycle counts and duration aggregates",
    async () => {

        const metricsCollector =
            new SamuelInMemoryMetricsCollector();

        await metricsCollector.record({

            type:
                "execution.started"

        });

        await metricsCollector.record({

            type:
                "execution.completed",

            durationMs:
                100

        });

        await metricsCollector.record({

            type:
                "execution.failed",

            durationMs:
                300

        });

        const metrics =
            await metricsCollector.getMetrics();

        assert.equal(
            metrics.executionsStarted,
            1
        );

        assert.equal(
            metrics.executionsCompleted,
            1
        );

        assert.equal(
            metrics.executionsFailed,
            1
        );

        assert.equal(
            metrics.totalExecutions,
            2
        );

        assert.equal(
            metrics.totalDurationMs,
            400
        );

        assert.equal(
            metrics.averageDurationMs,
            200
        );

    }
);
