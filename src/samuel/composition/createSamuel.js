// =====================================
// Samuel Composition Root
// PEMTS Atlas
// =====================================

const SamuelOrchestrator =
    require("../core/orchestrator");

const SamuelObserverRegistry =
    require("../observation/observerRegistry");

const SamuelInMemoryProviderRouter =
    require("../routing/inMemoryProviderRouter");

const {
    createProviderDefinition
} =
    require("../providers/factory/providerFactory");

const SamuelInMemoryTelemetrySink =
    require("../telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../telemetry/inMemoryTelemetryService");

// =====================================
// Create Samuel
// =====================================

function createSamuel(provider = null) {

    // =====================================
    // Provider Infrastructure
    // =====================================

    const providerDefinition =
        provider === null
            ? createProviderDefinition()
            : {
                key:
                    provider.getName
                        ? provider.getName()
                        : provider.name,

                provider
            };

    // =====================================
    // Validate Provider
    // =====================================

    if (
        !providerDefinition.provider ||
        typeof providerDefinition.provider.execute !== "function"
    ) {

        throw new Error(
            "Samuel composition provider must implement execute()."
        );

    }

    // =====================================
    // Provider Router
    // =====================================

    const providerRouter =
        new SamuelInMemoryProviderRouter({

            [providerDefinition.key]:
                providerDefinition.provider

        });

    // =====================================
    // Resolve Active Provider
    // =====================================

    const activeProvider =
        providerRouter.resolve(
            providerDefinition.key
        );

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

    const samuel =
        new SamuelOrchestrator(

            activeProvider,

            observerRegistry,

            telemetryService,

            providerRouter,

            providerDefinition.key

        );

    // =====================================
    // Expose Composition Infrastructure
    // =====================================

    samuel.providerRouter =
        providerRouter;

    samuel.providerKey =
        providerDefinition.key;

    return samuel;

}

// =====================================
// Public Interface
// =====================================

module.exports =
    createSamuel;