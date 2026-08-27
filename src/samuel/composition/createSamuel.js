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

const SamuelDefaultProviderSelection =
    require("../selection/defaultProviderSelection");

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

    if (
        typeof providerDefinition.key !== "string" ||
        providerDefinition.key.trim() === ""
    ) {

        throw new Error(
            "Samuel composition provider key is required."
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
    // Provider Selection
    // =====================================

    const providerSelection =
        new SamuelDefaultProviderSelection(
            providerDefinition.key
        );

    // =====================================
    // Select Active Provider
    // =====================================

    const selectedProviderKey =
        providerSelection.select(

            null,

            providerRouter.list()

        );

    // =====================================
    // Resolve Active Provider
    // =====================================

    const activeProvider =
        providerRouter.resolve(
            selectedProviderKey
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

            telemetryService

        );

    // =====================================
    // Expose Composition Infrastructure
    // =====================================

    samuel.providerRouter =
        providerRouter;

    samuel.providerSelection =
        providerSelection;

    samuel.providerKey =
        selectedProviderKey;

    return samuel;

}

// =====================================
// Public Interface
// =====================================

module.exports =
    createSamuel;