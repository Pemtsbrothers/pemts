const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelOrchestrator =
    require("../../src/samuel/core/orchestrator");

const SamuelProviderResolver =
    require("../../src/samuel/resolution/providerResolver");

const provider = {
    name: "resolver-provider",

    async execute(request) {
        return {
            provider: this.name,
            request
        };
    }
};

class TestProviderResolver
    extends SamuelProviderResolver {

    constructor() {
        super();
        this.calls = 0;
        this.receivedRequest = null;
    }

    resolve(request) {
        this.calls += 1;
        this.receivedRequest = request;
        return provider;
    }
}

test(
    "orchestrator delegates provider resolution to the resolver boundary",
    async () => {

        const providerResolver =
            new TestProviderResolver();

        const samuel =
            new SamuelOrchestrator(
                provider,
                null,
                {
                    async record() {
                        return true;
                    }
                },
                providerResolver
            );

        const response =
            await samuel.process(
                "Hello Samuel"
            );

        assert.equal(
            providerResolver.calls,
            1
        );

        assert.ok(
            providerResolver.receivedRequest
        );

        assert.equal(
            response.provider,
            "resolver-provider"
        );

    }
);

test(
    "orchestrator keeps execution context outside the provider boundary",
    async () => {

        let receivedProviderInput =
            null;

        const isolatedProvider = {

            name:
                "isolated-provider",

            async execute(input) {

                receivedProviderInput =
                    input;

                return {
                    message:
                        "provider executed"
                };

            }

        };

        class ContextBoundaryResolver
            extends SamuelProviderResolver {

            resolve() {

                return isolatedProvider;

            }

        }

        const samuel =
            new SamuelOrchestrator(
                isolatedProvider,
                null,
                {
                    async record() {
                        return true;
                    }
                },
                new ContextBoundaryResolver()
            );

        const response =
            await samuel.process(
                "Hello Samuel"
            );

        assert.equal(
            receivedProviderInput,
            "Hello Samuel"
        );

        assert.equal(
            typeof receivedProviderInput,
            "string"
        );

        assert.ok(
            response.execution
        );

        assert.ok(
            response.execution.executionId
        );

        assert.equal(
            response.execution.requestId,
            response.requestId
        );

        assert.ok(
            response.execution.traceId
        );

    }
);

test(
    "orchestrator preserves the original provider execution error",
    async () => {

        const originalError =
            new Error(
                "provider execution failed"
            );

        const failingProvider = {

            name:
                "failing-provider",

            async execute() {

                throw originalError;

            }

        };

        class FailingProviderResolver
            extends SamuelProviderResolver {

            resolve() {

                return failingProvider;

            }

        }

        const observedEvents = [];

        const samuel =
            new SamuelOrchestrator(
                failingProvider,
                {
                    async notify(event) {

                        observedEvents.push(
                            event
                        );

                        return [];

                    }
                },
                null,
                new FailingProviderResolver()
            );

        await assert.rejects(
            () =>
                samuel.process(
                    "Hello Samuel"
                ),
            (error) => {

                assert.equal(
                    error,
                    originalError
                );

                return true;

            }
        );

        const failedEvent =
            observedEvents.find(
                (event) =>
                    event.type ===
                    "execution.failed"
            );

        assert.ok(
            failedEvent
        );

        assert.equal(
            failedEvent.error,
            originalError
        );

        assert.equal(
            failedEvent.execution.status,
            "failed"
        );

    }
);

test(
    "orchestrator preserves provider execution when observation infrastructure fails",
    async () => {

        const authoritativeResult = {
            message:
                "authoritative provider result"
        };

        const successfulProvider = {

            name:
                "successful-provider",

            async execute() {

                return authoritativeResult;

            }

        };

        const failingObserverRegistry = {

            async notify() {

                throw new Error(
                    "telemetry infrastructure failed"
                );

            }

        };

        const samuel =
            new SamuelOrchestrator(
                successfulProvider,
                failingObserverRegistry,
                null,
                null
            );

        const response =
            await samuel.process(
                "Hello Samuel"
            );

        assert.deepEqual(
            response.result,
            authoritativeResult
        );

        assert.equal(
            response.provider,
            "successful-provider"
        );

    }
);


test(
    "orchestrator preserves provider results when an observer returns a failed observation result",
    async () => {
        const authoritativeResult = {
            message: "authoritative provider result"
        };

        const successfulProvider = {
            name: "successful-provider",

            async execute() {
                return authoritativeResult;
            }
        };

        const failedObservation = {
            observerIndex: 0,
            status: "failed",
            result: null,
            error: {
                name: "Error",
                message: "telemetry destination failed"
            }
        };

        const observedEvents = [];

        const registry = {
            async notify(event) {
                observedEvents.push(event);

                return [failedObservation];
            }
        };

        const samuel = new SamuelOrchestrator(
            successfulProvider,
            registry,
            null,
            null
        );

        const response = await samuel.process("Hello Samuel");

        assert.deepEqual(
            response.result,
            authoritativeResult
        );

        assert.equal(
            response.provider,
            "successful-provider"
        );

        assert.ok(
            observedEvents.some(
                event => event.type === "execution.started"
            )
        );

        assert.ok(
            observedEvents.some(
                event => event.type === "execution.completed"
            )
        );

        assert.equal(
            Object.hasOwn(response, "observationResults"),
            false,
            "The existing response contract should remain unchanged."
        );
    }
);


test(
    "orchestrator retains observation diagnostics independently of its response",
    async () => {
        const authoritativeResult = {
            message: "authoritative provider result"
        };

        const successfulProvider = {
            name: "successful-provider",

            async execute() {
                return authoritativeResult;
            }
        };

        const observationError = new Error(
            "telemetry destination failed"
        );

        const failedObservation = {
            observerIndex: 0,
            status: "failed",
            result: null,
            error: {
                name: observationError.name,
                message: observationError.message
            }
        };

        const observedEvents = [];

        const registry = {
            async notify(event) {
                observedEvents.push(event);

                if (event.type === "execution.completed") {
                    return [failedObservation];
                }

                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            successfulProvider,
            registry,
            null,
            null
        );

        const response = await samuel.process(
            "Hello Samuel"
        );

        assert.equal(
            response.result,
            authoritativeResult,
            "The provider result must remain unchanged."
        );

        assert.equal(
            Object.hasOwn(response, "observationResults"),
            false,
            "Observation diagnostics must not be added to the response."
        );

        assert.ok(
            observedEvents.some(
                event => event.type === "execution.completed"
            ),
            "The completed execution event should be observed."
        );

        assert.ok(
            Array.isArray(samuel.observationDiagnostics),
            "The orchestrator should expose a separate diagnostic collection."
        );

        const diagnostic =
            samuel.observationDiagnostics.find(
                item =>
                    item.eventType === "execution.completed"
            );

        assert.ok(
            diagnostic,
            "The completion observation failure should remain accessible."
        );

        assert.equal(
            diagnostic.status,
            "failed"
        );

        assert.equal(
            diagnostic.observerIndex,
            0
        );

        assert.equal(
            diagnostic.error.message,
            "telemetry destination failed"
        );

        assert.equal(
            diagnostic.requestId,
            response.requestId
        );

        assert.equal(
            diagnostic.traceId,
            response.execution.traceId
        );

        assert.equal(
            diagnostic.executionId,
            response.execution.executionId
        );
    }
);


test(
    "orchestrator correlates diagnostics across multiple executions",
    async () => {
        const successfulProvider = {
            name: "successful-provider",

            async execute(input) {
                return {
                    message: input
                };
            }
        };

        const registry = {
            async notify(event) {
                if (event.type !== "execution.completed") {
                    return [];
                }

                return [{
                    observerIndex: 0,
                    status: "failed",
                    result: null,
                    error: {
                        name: "Error",
                        message: "telemetry destination failed"
                    }
                }];
            }
        };

        const samuel = new SamuelOrchestrator(
            successfulProvider,
            registry,
            null,
            null
        );

        const firstResponse = await samuel.process(
            "First request"
        );

        const secondResponse = await samuel.process(
            "Second request"
        );

        const diagnostics =
            samuel.observationDiagnostics;

        assert.equal(
            diagnostics.length,
            2,
            "Both failed completion observations should be retained."
        );

        assert.notEqual(
            firstResponse.execution.executionId,
            secondResponse.execution.executionId,
            "Each execution should have a unique execution ID."
        );

        assert.equal(
            diagnostics[0].executionId,
            firstResponse.execution.executionId
        );

        assert.equal(
            diagnostics[1].executionId,
            secondResponse.execution.executionId
        );

        assert.equal(
            firstResponse.result.message,
            "First request"
        );

        assert.equal(
            secondResponse.result.message,
            "Second request"
        );
    }
);


test(
    "orchestrator preserves provider errors while retaining observation failures",
    async () => {
        const providerError = new Error(
            "Original provider execution failure."
        );

        const failingProvider = {
            name: "failing-provider",

            async execute() {
                throw providerError;
            }
        };

        const registry = {
            async notify(event) {
                if (event.type !== "execution.failed") {
                    return [];
                }

                return [{
                    observerIndex: 0,
                    status: "failed",
                    result: null,
                    error: {
                        name: "Error",
                        message: "Telemetry destination unavailable."
                    }
                }];
            }
        };

        const samuel = new SamuelOrchestrator(
            failingProvider,
            registry,
            null,
            null
        );

        await assert.rejects(
            () => samuel.process("Hello Samuel"),
            error => {
                assert.equal(
                    error,
                    providerError,
                    "Samuel must preserve the original provider error."
                );

                return true;
            }
        );

        const diagnostic =
            samuel.observationDiagnostics.find(
                item => item.eventType === "execution.failed"
            );

        assert.ok(
            diagnostic,
            "The failed execution observation should be retained."
        );

        assert.equal(
            diagnostic.status,
            "failed"
        );

        assert.equal(
            diagnostic.error.message,
            "Telemetry destination unavailable."
        );

        assert.ok(
            diagnostic.executionId,
            "The diagnostic should retain execution correlation."
        );
    }
);


test(
    "orchestrator excludes successful observations from diagnostic retention",
    async () => {
        const successfulProvider = {
            name: "successful-provider",

            async execute() {
                return {
                    message: "execution successful"
                };
            }
        };

        const registry = {
            async notify() {
                return [{
                    observerIndex: 0,
                    status: "succeeded",
                    result: {
                        recorded: true
                    },
                    error: null
                }];
            }
        };

        const samuel = new SamuelOrchestrator(
            successfulProvider,
            registry,
            null,
            null
        );

        const response = await samuel.process(
            "Hello Samuel"
        );

        assert.deepEqual(
            response.result,
            {
                message: "execution successful"
            }
        );

        assert.deepEqual(
            samuel.observationDiagnostics,
            [],
            "Successful observations must not enter diagnostic retention."
        );
    }
);


// =====================================
// Observation Diagnostic Retention Policy
// =====================================

function createDiagnosticTestOrchestrator(options = {}) {

    const successfulProvider = {
        name: "diagnostic-test-provider",

        async execute(input) {
            return { message: input };
        }
    };

    const registry = {
        async notify(event) {

            if (event.type !== "execution.completed") {
                return [];
            }

            return [{
                observerIndex: 0,
                status: "failed",
                result: null,
                error: {
                    name: "Error",
                    message: "Diagnostic test failure."
                }
            }];
        }
    };

    const telemetry = {
        resetCalls: 0,

        async record() {
            return true;
        },

        reset() {
            this.resetCalls += 1;
        }
    };

    const samuel = new SamuelOrchestrator(
        successfulProvider,
        registry,
        telemetry,
        null,
        options
    );

    return { samuel, telemetry };
}


test(
    "orchestrator uses a default observation diagnostic capacity of 500",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        for (let index = 0; index < 501; index += 1) {
            await samuel.process(`Request ${index}`);
        }

        assert.equal(
            samuel.observationDiagnostics.length,
            500
        );

        assert.equal(
            samuel.observationDiagnostics[0].eventType,
            "execution.completed"
        );

        assert.equal(
            samuel.observationDiagnostics[0].executionId !==
                undefined,
            true
        );
    }
);


test(
    "orchestrator respects a custom observation diagnostic capacity",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator({
                observationDiagnosticsCapacity: 2
            });

        await samuel.process("First request");
        await samuel.process("Second request");
        await samuel.process("Third request");

        assert.equal(
            samuel.observationDiagnostics.length,
            2
        );
    }
);


test(
    "orchestrator rejects invalid observation diagnostic capacities",
    async () => {

        const invalidCapacities = [
            0,
            -1,
            1.5,
            "3",
            null
        ];

        for (const capacity of invalidCapacities) {

            assert.throws(
                () => createDiagnosticTestOrchestrator({
                    observationDiagnosticsCapacity: capacity
                }),
                /capacity/i
            );

        }
    }
);


test(
    "orchestrator evicts the oldest diagnostic using FIFO retention",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator({
                observationDiagnosticsCapacity: 2
            });

        const firstResponse =
            await samuel.process("First request");

        const secondResponse =
            await samuel.process("Second request");

        const thirdResponse =
            await samuel.process("Third request");

        const diagnostics =
            samuel.observationDiagnostics;

        assert.equal(
            diagnostics.length,
            2
        );

        assert.equal(
            diagnostics[0].executionId,
            secondResponse.execution.executionId
        );

        assert.equal(
            diagnostics[1].executionId,
            thirdResponse.execution.executionId
        );

        assert.notEqual(
            diagnostics[0].executionId,
            firstResponse.execution.executionId
        );
    }
);


test(
    "orchestrator retrieves observation diagnostics by execution ID",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        const first =
            await samuel.process("First request");

        const second =
            await samuel.process("Second request");

        const diagnostics =
            samuel.getObservationDiagnosticsByExecutionId(
                first.execution.executionId
            );

        assert.equal(diagnostics.length, 1);

        assert.equal(
            diagnostics[0].executionId,
            first.execution.executionId
        );

        assert.notEqual(
            diagnostics[0].executionId,
            second.execution.executionId
        );
    }
);


test(
    "orchestrator retrieves observation diagnostics by request ID",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        const response =
            await samuel.process("Request lookup");

        const diagnostics =
            samuel.getObservationDiagnosticsByRequestId(
                response.requestId
            );

        assert.equal(diagnostics.length, 1);

        assert.equal(
            diagnostics[0].requestId,
            response.requestId
        );
    }
);


test(
    "orchestrator retrieves observation diagnostics by trace ID",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        const response =
            await samuel.process("Trace lookup");

        const diagnostics =
            samuel.getObservationDiagnosticsByTraceId(
                response.execution.traceId
            );

        assert.equal(diagnostics.length, 1);

        assert.equal(
            diagnostics[0].traceId,
            response.execution.traceId
        );
    }
);


test(
    "orchestrator diagnostic retrieval does not expose internal collection storage",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        await samuel.process("Collection isolation");

        const retrieved =
            samuel.getObservationDiagnosticsByRequestId(
                samuel.observationDiagnostics[0].requestId
            );

        assert.notEqual(
            retrieved,
            samuel.observationDiagnostics
        );

        retrieved.pop();

        assert.equal(
            samuel.observationDiagnostics.length,
            1
        );

        assert.ok(
            Object.isFrozen(samuel.observationDiagnostics[0])
        );

        assert.ok(
            Object.isFrozen(
                samuel.observationDiagnostics[0].error
            )
        );
    }
);


test(
    "orchestrator resets diagnostics independently of telemetry",
    async () => {

        const { samuel, telemetry } =
            createDiagnosticTestOrchestrator();

        await samuel.process("Before reset");

        assert.equal(
            samuel.observationDiagnostics.length,
            1
        );

        samuel.resetObservationDiagnostics();

        assert.deepEqual(
            samuel.observationDiagnostics,
            []
        );

        assert.equal(
            telemetry.resetCalls,
            0,
            "Diagnostic reset must not reset telemetry."
        );

        await samuel.process("After reset");

        assert.equal(
            samuel.observationDiagnostics.length,
            1
        );
    }
);


test(
    "orchestrator prevents external mutation of private diagnostic storage",
    async () => {

        const { samuel } =
            createDiagnosticTestOrchestrator();

        await samuel.process("Encapsulation test");

        const snapshot =
            samuel.observationDiagnostics;

        assert.ok(
            Object.isFrozen(snapshot),
            "Diagnostic snapshots must be frozen."
        );

        assert.equal(
            snapshot.length,
            1
        );

        assert.throws(
            () => snapshot.push({
                status: "failed"
            }),
            TypeError
        );

        assert.throws(
            () => snapshot.pop(),
            TypeError
        );

        assert.equal(
            samuel.observationDiagnostics.length,
            1,
            "External mutation must not alter internal diagnostic storage."
        );

        assert.equal(
            samuel.getObservationDiagnosticsByRequestId(
                snapshot[0].requestId
            ).length,
            1
        );
    }
);
