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

// Internal orchestrator configuration.
const OBSERVATION_DIAGNOSTICS_CAPACITY =
    Symbol("observationDiagnosticsCapacity");

// =====================================
// Orchestrator
// =====================================

class SamuelOrchestrator {

    #observationDiagnostics = [];


    constructor(
        provider,
        observerRegistry = null,
        telemetryService = null,
        providerResolver = null,
        options = {}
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
        // Validate Orchestrator Options
        // =====================================

        if (
            !options ||
            typeof options !== "object" ||
            Array.isArray(options)
        ) {

            throw new Error(
                "Samuel orchestrator options must be an object."
            );

        }

        const hasDiagnosticCapacity =
            Object.prototype.hasOwnProperty.call(
                options,
                "observationDiagnosticsCapacity"
            );

        const diagnosticCapacity =
            hasDiagnosticCapacity
                ? options.observationDiagnosticsCapacity
                : 500;

        if (
            !Number.isInteger(diagnosticCapacity) ||
            diagnosticCapacity <= 0
        ) {

            throw new Error(
                "Observation diagnostics capacity must be a positive integer."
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

        // =====================================
        // Observation Diagnostics
        // =====================================

        this.#observationDiagnostics = [];

        this[OBSERVATION_DIAGNOSTICS_CAPACITY] =
            diagnosticCapacity;

    }

    // =====================================
    // Observation Diagnostics Snapshot
    // =====================================

    get observationDiagnostics() {

        return Object.freeze([
            ...this.#observationDiagnostics
        ]);

    }

    // =====================================
    // Observation Diagnostic Retrieval
    // =====================================

    getObservationDiagnosticsByExecutionId(executionId) {

        return this.#observationDiagnostics.filter(
            diagnostic =>
                diagnostic.executionId === executionId
        );

    }

    getObservationDiagnosticsByRequestId(requestId) {

        return this.#observationDiagnostics.filter(
            diagnostic =>
                diagnostic.requestId === requestId
        );

    }

    getObservationDiagnosticsByTraceId(traceId) {

        return this.#observationDiagnostics.filter(
            diagnostic =>
                diagnostic.traceId === traceId
        );

    }

    // =====================================
    // Reset Observation Diagnostics
    // =====================================

    resetObservationDiagnostics() {

        this.#observationDiagnostics.length = 0;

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
                provider
                    ? this.getProviderName(provider)
                    : null,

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
        error = null,
        failureStage = null
    ) {

        return new SamuelExecutionEvent({

            type,

            execution,

            error,

            failureStage

        });

    }

    // =====================================
    // Publish Observation
    // =====================================

    async publishObservation(event) {

        try {

            const results =
                await this.observerRegistry.notify(
                    event
                );

            // =====================================
            // Retain Failed Observation Diagnostics
            // =====================================

            try {

                if (Array.isArray(results)) {

                    const execution =
                        event.execution || {};

                    for (const observation of results) {

                        if (
                            observation.status !== "failed"
                        ) {

                            continue;

                        }

                        const error =
                            observation.error &&
                            typeof observation.error === "object"
                                ? Object.freeze({
                                    ...observation.error
                                })
                                : null;

                        const diagnostic =
                            Object.freeze({

                                requestId:
                                    execution.requestId || null,

                                traceId:
                                    execution.traceId || null,

                                executionId:
                                    execution.executionId || null,

                                eventType:
                                    event.type,

                                observerIndex:
                                    observation.observerIndex,

                                status:
                                    observation.status,

                                error

                            });

                        // Enforce bounded FIFO retention.
                        if (
                            this.#observationDiagnostics.length >=
                            this[OBSERVATION_DIAGNOSTICS_CAPACITY]
                        ) {

                            this.#observationDiagnostics.shift();

                        }

                        this.#observationDiagnostics.push(
                            diagnostic
                        );

                    }

                }

            } catch (diagnosticError) {

                // Diagnostic retention is also
                // non-authoritative. It must never
                // control Samuel execution.

            }

            return results;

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

        // Establish lifecycle identity and timing
        // before provider resolution begins.

        let executionContext =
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

        let provider = null;

        let failureStage =
            "provider_resolution";

        // =====================================
        // Provider Resolution and Execution
        // =====================================

        try {

            provider =
                this.resolveProvider(
                    normalizedRequest
                );

            if (
                !provider ||
                typeof provider.execute !== "function"
            ) {

                throw new Error(
                    "Resolved provider must implement execute()."
                );

            }

            executionContext =
                executionContext.withProvider(
                    this.getProviderName(provider)
                );

            failureStage =
                "provider_execution";

            const result =
                await provider.execute(
                    normalizedRequest.input
                );

            // =====================================
            // Response Construction
            // =====================================

            failureStage =
                "response_construction";

            const completedContext =
                executionContext.complete();

            const response =
                this.createResponse(

                    normalizedRequest,

                    result,

                    completedContext,

                    provider

                );

            // =====================================
            // Execution Completed
            // =====================================

            const completedEvent =
                this.createExecutionEvent(

                    EXECUTION_EVENT_TYPES.COMPLETED,

                    completedContext.toJSON()

                );

            await this.publishObservation(
                completedEvent
            );

            return response;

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

                    error,

                    failureStage

                );

            await this.publishObservation(
                failedEvent
            );

            // Preserve the original operational error.

            throw error;

        }

    }
}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelOrchestrator;