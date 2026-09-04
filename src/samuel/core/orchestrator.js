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

const SamuelTelemetryService =
    require("../telemetry/telemetryService");

const SamuelProviderResolver =
    require("../resolution/providerResolver");

// =====================================
// Orchestrator
// =====================================

class SamuelOrchestrator {

    constructor(
        provider,
        observerRegistry = null,
        telemetryService = null,
        providerResolver = null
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
        // Validate Provider Resolver
        // =====================================

        if (
            providerResolver !== null &&
            !(
                providerResolver instanceof
                SamuelProviderResolver
            )
        ) {

            throw new Error(
                "Samuel provider resolver must implement the provider resolver contract."
            );

        }

        // =====================================
        // Determine Infrastructure Mode
        // =====================================

        const usingDefaultRegistry =
            observerRegistry === null;

        // =====================================
        // Validate Telemetry Service
        // =====================================

        if (
            usingDefaultRegistry &&
            telemetryService === null
        ) {

            throw new Error(
                "Samuel telemetry service is required when using the default observer registry."
            );

        }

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

        this.providerResolver =
            providerResolver;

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
    // Resolve Provider
    // =====================================

    resolveProvider(request = null) {

        if (
            this.providerResolver === null
        ) {

            return this.provider;

        }

        return this.providerResolver.resolve(
            request
        );

    }

    // =====================================
    // Resolve Provider Name
    // =====================================

    getProviderName(provider = null) {

        const resolvedProvider =
            provider || this.resolveProvider();

        return resolvedProvider.getName
            ? resolvedProvider.getName()
            : resolvedProvider.name;

    }

    // =====================================
    // Create Execution Context
    // =====================================

    createExecutionContext(
        request,
        provider = null
    ) {

        return new SamuelExecutionContext({

            requestId:
                request.requestId,

            traceId:
                request.traceId,

            provider:
                this.getProviderName(
                    provider
                ),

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
        executionContext,
        provider = null
    ) {

        return new SamuelResponse({

            requestId:
                request.requestId,

            traceId:
                request.traceId,

            identity:
                this.identity.name,

            provider:
                this.getProviderName(
                    provider
                ),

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

        const provider =
            this.resolveProvider(
                normalizedRequest
            );

        const executionContext =
            this.createExecutionContext(
                normalizedRequest,
                provider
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
                await provider.execute(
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

                completedContext,

                provider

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