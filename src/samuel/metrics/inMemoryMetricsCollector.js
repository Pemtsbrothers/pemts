// =====================================
// Samuel In-Memory Metrics Collector
// PEMTS Atlas
// =====================================

const SamuelMetricsCollector =
    require("./metricsCollector");

// =====================================
// Metrics Collector
// =====================================

class SamuelInMemoryMetricsCollector
    extends SamuelMetricsCollector {

    constructor() {

        super();

        this.metrics = {

            executionsStarted: 0,

            executionsCompleted: 0,

            executionsFailed: 0,

            totalDurationMs: 0

        };

    }

    // =====================================
    // Record Telemetry
    // =====================================

    async record(record) {

        if (!record) {

            throw new Error(
                "Samuel metrics collector requires a telemetry record."
            );

        }

        switch (record.type) {

            case "execution.started":

                this.metrics.executionsStarted += 1;

                break;

            case "execution.completed":

                this.metrics.executionsCompleted += 1;

                this.addDuration(
                    record.durationMs
                );

                break;

            case "execution.failed":

                this.metrics.executionsFailed += 1;

                this.addDuration(
                    record.durationMs
                );

                break;

            default:

                throw new Error(
                    `Unsupported Samuel metrics event type: ${record.type}`
                );

        }

        return this.getMetrics();

    }

    // =====================================
    // Record Duration
    // =====================================

    addDuration(durationMs) {

        if (
            typeof durationMs === "number" &&
            Number.isFinite(durationMs) &&
            durationMs >= 0
        ) {

            this.metrics.totalDurationMs +=
                durationMs;

        }

    }

    // =====================================
    // Read Metrics
    // =====================================

    async getMetrics() {

        const totalExecutions =
            this.metrics.executionsCompleted +
            this.metrics.executionsFailed;

        const averageDurationMs =
            totalExecutions > 0
                ? this.metrics.totalDurationMs /
                  totalExecutions
                : 0;

        return {

            executionsStarted:
                this.metrics.executionsStarted,

            executionsCompleted:
                this.metrics.executionsCompleted,

            executionsFailed:
                this.metrics.executionsFailed,

            totalDurationMs:
                this.metrics.totalDurationMs,

            averageDurationMs,

            totalExecutions

        };

    }

    // =====================================
    // Reset Metrics
    // =====================================

    async reset() {

        this.metrics = {

            executionsStarted: 0,

            executionsCompleted: 0,

            executionsFailed: 0,

            totalDurationMs: 0

        };

        return true;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryMetricsCollector;