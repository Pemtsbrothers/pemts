// =====================================
// Samuel AI Orchestrator
// PEMTS Atlas
// =====================================

const identity =
    require("./identity");

const SamuelRequest =
    require("../contracts/request");

const SamuelResponse =
    require("../contracts/response");

const {
    SamuelExecutionContext
} = require("../context/executionContext");

const {
    SamuelExecutionEvent,
    EXECUTION_EVENT_TYPES
} = require("../observation/executionEvent");

const SamuelObserverRegistry =
    require("../observation/observerRegistry");

const SamuelInMemoryTelemetrySink =
    require("../telemetry/sinks/inMemoryTelemetrySink");

const SamuelInMemoryMetricsCollector =
    require("../metrics/inMemoryMetricsCollector");

const SamuelInMemoryTelemetryService =
    require("../telemetry/inMemoryTelemetryService");

// =====================================
// Orchestrator
// =====================================

class SamuelOrchestrator {

    constructor(
        provider,
        observerRegistry = null,
        telemetryService = null
    ) {

        // =====================================
        // Validate Provider
        // =====================================

        if (!provider) {

            throw new Error(
                "An AI provider is required."
            );

        }

        if (
            typeof provider.execute !== "function"
        ) {

            throw new Error(
                "Provider must implement execute()."
            );

        }

        // =====================================
        // Determine Infrastructure Mode
        // =====================================

        const usingDefaultRegistry =
            observerRegistry === null;

        // =====================================
        // Default Telemetry Service
        // =====================================

        if (
            usingDefaultRegistry &&
            telemetryService === null
        ) {

            const telemetrySink =
                new SamuelInMemoryTelemetrySink();

            const metricsCollector =
                new SamuelInMemoryMetricsCollector();

            telemetryService =
                new SamuelInMemoryTelemetryService({

                    sink:
                        telemetrySink,

                    metricsCollector:
                        metricsCollector

                });

        }

        // =====================================
        // Validate Telemetry Service
        // =====================================

        if (
            telemetryService !== null &&
            typeof telemetryService.record !== "function"
        ) {

            throw new Error(
                "Samuel telemetry service must implement record()."
            );

        }

        // =====================================
        // Default Observer Registry
        // =====================================

        if (usingDefaultRegistry) {

            observerRegistry =
                new SamuelObserverRegistry([

                    {

                        async observe(event) {

                            return telemetryService.record(
                                event
                            );

                        }

                    }

                ]);

        }

        // =====================================
        // Validate Observer Registry
        // =====================================

        if (
            !observerRegistry ||
            typeof observerRegistry.notify !== "function"
        ) {

            throw new Error(
                "A valid Samuel observer registry is required."
            );

        }

        // =====================================
        // Store Dependencies
        // =====================================

        this.identity =
            identity;

        this.provider =
            provider;

        this.observerRegistry =
            observerRegistry;

        this.telemetryService =
            telemetryService;

    }

    // =====================================
    // Normalize Request
    // =====================================

    normalizeRequest(request) {

        if (
            request instanceof SamuelRequest
        ) {

            return request;

        }

        return new SamuelRequest(
            request
        );

    }

    // =====================================
    // Resolve Provider Name
    // =====================================

    getProviderName() {

        return this.provider.getName
            ? this.provider.getName()
            : this.provider.name;

    }

    // =====================================
    // Create Execution Context
    // =====================================

    createExecutionContext(request) {

        return new SamuelExecutionContext({

            requestId:
                request.requestId,

            traceId:
                request.traceId,

            provider:
                this.getProviderName(),

            metadata:
                request.metadata

        });

    }

    // =====================================
    // Build Execution Event
    // =====================================

    createExecutionEvent(
        type,
        execution,
        error = null
    ) {

        return new SamuelExecutionEvent({

            type,

            execution,

            error

        });

    }

    // =====================================
    // Publish Observation
    // =====================================

    async publishObservation(event) {

        try {

            return await this.observerRegistry.notify(
                event
            );

        } catch (error) {

            // Observation is non-authoritative.
            // Observer infrastructure must never
            // control Samuel execution.

            return [];

        }

    }

    // =====================================
    // Build Response
    // =====================================

    createResponse(
        request,
        result,
        executionContext
    ) {

        return new SamuelResponse({

            requestId:
                request.requestId,

            traceId:
                request.traceId,

            identity:
                this.identity.name,

            provider:
                this.getProviderName(),

            result,

            metadata:
                request.metadata,

            execution:
                executionContext.toJSON()

        });

    }

    // =====================================
    // Process Request
    // =====================================

    async process(request) {

        const normalizedRequest =
            this.normalizeRequest(
                request
            );

        const executionContext =
            this.createExecutionContext(
                normalizedRequest
            );

        // =====================================
        // Execution Started
        // =====================================

        const startedEvent =
            this.createExecutionEvent(

                EXECUTION_EVENT_TYPES.STARTED,

                executionContext.toJSON()

            );

        await this.publishObservation(
            startedEvent
        );

        // =====================================
        // Provider Execution
        // =====================================

        try {

            const result =
                await this.provider.execute(
                    normalizedRequest.input
                );

            // =====================================
            // Execution Completed
            // =====================================

            const completedContext =
                executionContext.complete();

            const completedEvent =
                this.createExecutionEvent(

                    EXECUTION_EVENT_TYPES.COMPLETED,

                    completedContext.toJSON()

                );

            await this.publishObservation(
                completedEvent
            );

            return this.createResponse(

                normalizedRequest,

                result,

                completedContext

            );

        } catch (error) {

            // =====================================
            // Execution Failed
            // =====================================

            const failedContext =
                executionContext.fail();

            const failedEvent =
                this.createExecutionEvent(

                    EXECUTION_EVENT_TYPES.FAILED,

                    failedContext.toJSON(),

                    error

                );

            await this.publishObservation(
                failedEvent
            );

            // Preserve the original provider
            // or execution error.

            throw error;

        }

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelOrchestrator;