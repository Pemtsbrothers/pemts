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
