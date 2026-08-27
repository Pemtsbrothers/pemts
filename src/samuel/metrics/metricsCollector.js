// =====================================
// Samuel Metrics Collector Contract
// PEMTS Atlas
// =====================================

class SamuelMetricsCollector {

    // =====================================
    // Record Telemetry
    // =====================================

    async record(record) {

        if (!record) {

            throw new Error(
                "Samuel metrics collector requires a telemetry record."
            );

        }

        throw new Error(
            "Samuel metrics collector must implement record()."
        );

    }

    // =====================================
    // Read Metrics
    // =====================================

    async getMetrics() {

        throw new Error(
            "Samuel metrics collector must implement getMetrics()."
        );

    }

    // =====================================
    // Reset Metrics
    // =====================================

    async reset() {

        throw new Error(
            "Samuel metrics collector must implement reset()."
        );

    }

}

module.exports =
    SamuelMetricsCollector;