// =====================================
// Samuel Composition Root
// PEMTS Atlas
// =====================================

const SamuelOrchestrator =
    require("../core/orchestrator");

const SamuelObserverRegistry =
    require("../observation/observerRegistry");

const SamuelTelemetryObserver =
    require("../telemetry/telemetryObserver");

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

    if (!provider) {

        throw new Error(
            "Samuel composition requires an AI provider."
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

            new SamuelTelemetryObserver({

                sink:
                    telemetrySink,

                metricsCollector:
                    metricsCollector

            })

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