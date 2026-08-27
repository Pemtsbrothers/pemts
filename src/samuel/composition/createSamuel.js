// =====================================
// Samuel Composition Root
// PEMTS Atlas
// =====================================

const SamuelOrchestrator =
    require("../core/orchestrator");

const SamuelObserverRegistry =
    require("../observation/observerRegistry");

const SamuelInMemoryTelemetrySink =
    require("../telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../telemetry/inMemoryTelemetryService");

// =====================================
// Create Samuel
// =====================================

function createSamuel(provider) {

    // =====================================
    // Validate Provider
    // =====================================

    if (!provider) {

        throw new Error(
            "Samuel composition requires an AI provider."
        );

    }

    if (
        typeof provider.execute !== "function"
    ) {

        throw new Error(
            "Samuel composition provider must implement execute()."
        );

    }

    // =====================================
    // Telemetry Infrastructure
    // =====================================

    const telemetrySink =
        new SamuelInMemoryTelemetrySink();

    const metricsCollector =
        new SamuelInMemoryMetricsCollector();

    const telemetryService =
        new SamuelInMemoryTelemetryService({

            sink:
                telemetrySink,

            metricsCollector:
                metricsCollector

        });

    // =====================================
    // Observer Infrastructure
    // =====================================

    const observerRegistry =
        new SamuelObserverRegistry([

            {

                async observe(event) {

                    return telemetryService.record(
                        event
                    );

                }

            }

        ]);

    // =====================================
    // Samuel Orchestrator
    // =====================================

    return new SamuelOrchestrator(

        provider,

        observerRegistry,

        telemetryService

    );

}

// =====================================
// Public Interface
// =====================================

module.exports =
    createSamuel;