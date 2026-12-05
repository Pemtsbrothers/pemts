const assert = require("node:assert/strict");
const { test } = require("node:test");

const SamuelOrchestrator =
    require("../../src/samuel/core/orchestrator");

const SamuelProviderResolver =
    require("../../src/samuel/resolution/providerResolver");

const {
    SamuelExecutionContext
} = require("../../src/samuel/context/executionContext");

const SamuelTelemetryObserver =
    require("../../src/samuel/telemetry/telemetryObserver");


const fallbackProvider = {
    name: "fallback-provider",

    async execute(input) {
        return { message: input };
    }
};


test(
    "provider resolution failure produces a correlated failed lifecycle",
    async () => {
        const observedEvents = [];

        class FailingResolver extends SamuelProviderResolver {
            resolve() {
                throw new Error("Provider resolution unavailable.");
            }
        }

        const registry = {
            async notify(event) {
                observedEvents.push(event);
                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            fallbackProvider,
            registry,
            null,
            new FailingResolver()
        );

        await assert.rejects(
            () => samuel.process("Hello Samuel"),
            /Provider resolution unavailable/
        );

        assert.deepEqual(
            observedEvents.map(event => event.type),
            [
                "execution.started",
                "execution.failed"
            ]
        );

        const started = observedEvents[0];
        const failed = observedEvents[1];

        assert.equal(started.execution.provider, null);
        assert.equal(failed.execution.provider, null);

        assert.equal(
            failed.failureStage,
            "provider_resolution"
        );

        assert.equal(
            failed.execution.status,
            "failed"
        );

        assert.ok(failed.execution.durationMs >= 0);

        for (const key of [
            "requestId",
            "traceId",
            "executionId"
        ]) {
            assert.ok(started.execution[key]);
            assert.equal(
                failed.execution[key],
                started.execution[key]
            );
        }
    }
);


test(
    "provider execution failure is classified separately from resolution failure",
    async () => {
        const observedEvents = [];

        const providerError = new Error(
            "Provider execution failed."
        );

        const failingProvider = {
            name: "failing-provider",

            async execute() {
                throw providerError;
            }
        };

        class SuccessfulResolver extends SamuelProviderResolver {
            resolve() {
                return failingProvider;
            }
        }

        const registry = {
            async notify(event) {
                observedEvents.push(event);
                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            fallbackProvider,
            registry,
            null,
            new SuccessfulResolver()
        );

        await assert.rejects(
            () => samuel.process("Hello Samuel"),
            error => error === providerError
        );

        assert.deepEqual(
            observedEvents.map(event => event.type),
            [
                "execution.started",
                "execution.failed"
            ]
        );

        const failed = observedEvents[1];

        assert.equal(
            failed.failureStage,
            "provider_execution"
        );

        assert.equal(
            failed.execution.provider,
            "failing-provider"
        );

        assert.equal(
            failed.execution.status,
            "failed"
        );

        assert.ok(failed.execution.durationMs >= 0);
    }
);


test(
    "immutable provider snapshots preserve execution identity and start time",
    () => {
        const startedAt =
            "2026-11-13T07:00:00.000Z";

        const initial = new SamuelExecutionContext({
            requestId: "request-sam-g01",
            traceId: "trace-sam-g01",
            executionId: "execution-sam-g01",
            metadata: {
                source: "sam-g01-test"
            },
            startedAt
        });

        const resolved =
            initial.withProvider("resolved-provider");

        assert.notEqual(resolved, initial);

        assert.ok(Object.isFrozen(initial));
        assert.ok(Object.isFrozen(resolved));

        assert.equal(
            initial.provider,
            null
        );

        assert.equal(
            resolved.provider,
            "resolved-provider"
        );

        assert.equal(
            resolved.executionId,
            initial.executionId
        );

        assert.equal(
            resolved.requestId,
            initial.requestId
        );

        assert.equal(
            resolved.traceId,
            initial.traceId
        );

        assert.equal(
            resolved.startedAt,
            initial.startedAt
        );

        assert.equal(
            resolved.startedAt,
            startedAt
        );

        assert.equal(
            resolved.status,
            "running"
        );

        const completed =
            resolved.complete();

        assert.equal(
            completed.status,
            "completed"
        );

        assert.throws(
            () => completed.withProvider("another-provider"),
            /running execution context/
        );
    }
);


test(
    "telemetry observer preserves failure stage in telemetry records",
    async () => {
        let storedRecord = null;

        const observer = new SamuelTelemetryObserver({
            sink: {
                async write(record) {
                    storedRecord = record;
                }
            }
        });

        await observer.observe({
            type: "execution.failed",

            execution: {
                requestId: "request-telemetry-stage",
                traceId: "trace-telemetry-stage",
                executionId: "execution-telemetry-stage",
                provider: null,
                model: null,
                status: "failed",
                startedAt: "2026-11-13T07:00:00.000Z",
                completedAt: "2026-11-13T07:00:01.000Z",
                durationMs: 1000
            },

            error: new Error("Resolution failed."),

            failureStage: "provider_resolution",

            occurredAt: "2026-11-13T07:00:01.000Z"
        });

        assert.ok(storedRecord);

        assert.equal(
            storedRecord.failureStage,
            "provider_resolution"
        );

        assert.equal(
            storedRecord.toJSON().failureStage,
            "provider_resolution"
        );
    }
);


test(
    "invalid requests are rejected before the execution lifecycle begins",
    async () => {
        const observedEvents = [];

        const registry = {
            async notify(event) {
                observedEvents.push(event);
                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            fallbackProvider,
            registry
        );

        await assert.rejects(
            () => samuel.process("   "),
            /non-empty string/
        );

        assert.deepEqual(
            observedEvents,
            []
        );
    }
);

test(
    "successful lifecycle preserves its original start timestamp and correlation",
    async () => {
        const observedEvents = [];

        const successfulProvider = {
            name: "lifecycle-provider",

            async execute(input) {
                return { message: input };
            }
        };

        class SuccessfulResolver extends SamuelProviderResolver {
            resolve() {
                return successfulProvider;
            }
        }

        const registry = {
            async notify(event) {
                observedEvents.push(event);
                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            fallbackProvider,
            registry,
            null,
            new SuccessfulResolver()
        );

        const response =
            await samuel.process("Lifecycle continuity");

        assert.deepEqual(
            observedEvents.map(event => event.type),
            [
                "execution.started",
                "execution.completed"
            ]
        );

        const started = observedEvents[0].execution;
        const completed = observedEvents[1].execution;

        assert.equal(started.provider, null);
        assert.equal(completed.provider, "lifecycle-provider");

        assert.equal(
            completed.startedAt,
            started.startedAt
        );

        assert.equal(
            completed.executionId,
            started.executionId
        );

        assert.equal(
            completed.requestId,
            started.requestId
        );

        assert.equal(
            completed.traceId,
            started.traceId
        );

        assert.equal(
            completed.status,
            "completed"
        );

        assert.ok(completed.durationMs >= 0);

        assert.equal(
            response.execution.startedAt,
            started.startedAt
        );
    }
);


test(
    "response construction failure produces one failed terminal event",
    async () => {
        const observedEvents = [];

        const successfulProvider = {
            name: "response-test-provider",

            async execute() {
                return { message: "Provider succeeded." };
            }
        };

        class SuccessfulResolver extends SamuelProviderResolver {
            resolve() {
                return successfulProvider;
            }
        }

        const registry = {
            async notify(event) {
                observedEvents.push(event);
                return [];
            }
        };

        const samuel = new SamuelOrchestrator(
            fallbackProvider,
            registry,
            null,
            new SuccessfulResolver()
        );

        const responseError = new Error(
            "Response construction failed."
        );

        samuel.createResponse = () => {
            throw responseError;
        };

        await assert.rejects(
            () => samuel.process("Build response"),
            error => error === responseError
        );

        assert.deepEqual(
            observedEvents.map(event => event.type),
            [
                "execution.started",
                "execution.failed"
            ]
        );

        const failed = observedEvents[1];

        assert.equal(
            failed.failureStage,
            "response_construction"
        );

        assert.equal(
            failed.execution.status,
            "failed"
        );

        assert.equal(
            failed.execution.provider,
            "response-test-provider"
        );

        assert.ok(
            failed.execution.durationMs >= 0
        );
    }
);
