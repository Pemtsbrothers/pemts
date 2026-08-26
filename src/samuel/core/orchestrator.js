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

const SamuelTelemetryObserver =
    require("../telemetry/telemetryObserver");

const SamuelInMemoryTelemetrySink =
    require("../telemetry/sinks/inMemoryTelemetrySink");

// =====================================
// Orchestrator
// =====================================

class SamuelOrchestrator {

    constructor(
        provider,
        observerRegistry = null
    ) {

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

        if (observerRegistry === null) {

            const telemetrySink =
                new SamuelInMemoryTelemetrySink();

            const telemetryObserver =
                new SamuelTelemetryObserver(
                    telemetrySink
                );

            observerRegistry =
                new SamuelObserverRegistry([

                    telemetryObserver

                ]);

            this.telemetrySink =
                telemetrySink;

        }

        if (
            !observerRegistry ||
            typeof observerRegistry.notify !== "function"
        ) {

            throw new Error(
                "A valid Samuel observer registry is required."
            );

        }

        this.identity =
            identity;

        this.provider =
            provider;

        this.observerRegistry =
            observerRegistry;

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

        const startedEvent =
            this.createExecutionEvent(

                EXECUTION_EVENT_TYPES.STARTED,

                executionContext.toJSON()

            );

        await this.publishObservation(
            startedEvent
        );

        try {

            const result =
                await this.provider.execute(
                    normalizedRequest.input
                );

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