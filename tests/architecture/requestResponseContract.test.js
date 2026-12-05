// =====================================
// Samuel Request and Response Contract Tests
// PEMTS Atlas
// =====================================

const assert = require("node:assert/strict");

const {
    test
} = require("node:test");

const SamuelRequest =
    require("../../src/samuel/contracts/request");

const SamuelResponse =
    require("../../src/samuel/contracts/response");

const SamuelCapabilityRequirement =
    require("../../src/samuel/contracts/capabilityRequirement");

const {
    SamuelExecutionContext
} = require("../../src/samuel/context/executionContext");

const SamuelOrchestrator =
    require("../../src/samuel/core/orchestrator");

// =====================================
// Request Contract
// =====================================

test(
    "request normalizes input and establishes correlation identifiers",
    () => {
        const request = new SamuelRequest("  Hello Samuel  ");

        assert.equal(request.input, "Hello Samuel");
        assert.equal(request.source, "unknown");
        assert.equal(typeof request.requestId, "string");
        assert.equal(typeof request.traceId, "string");
        assert.ok(request.requestId.length > 0);
        assert.ok(request.traceId.length > 0);
    }
);

test(
    "request preserves explicitly supplied identifiers and metadata",
    () => {
        const metadata = {
            channel: "test",
            session: "session-001"
        };

        const request = new SamuelRequest(
            "Hello Samuel",
            {
                source: "contract-test",
                requestId: "request-001",
                traceId: "trace-001",
                metadata
            }
        );

        assert.equal(request.source, "contract-test");
        assert.equal(request.requestId, "request-001");
        assert.equal(request.traceId, "trace-001");
        assert.equal(request.metadata, metadata);
        assert.ok(Object.isFrozen(request));
        assert.ok(Object.isFrozen(request.metadata));
    }
);

test(
    "request rejects empty and non-string input",
    () => {
        for (const input of ["", "   ", null, {}, 123]) {
            assert.throws(
                () => new SamuelRequest(input),
                /non-empty string/
            );
        }
    }
);

test(
    "request serializes capability requirements",
    () => {
        const requirement =
            new SamuelCapabilityRequirement({
                chat: true,
                streaming: false
            });

        const request = new SamuelRequest(
            "Hello Samuel",
            {
                capabilityRequirement: requirement
            }
        );

        assert.deepEqual(
            request.toJSON().capabilityRequirement,
            {
                chat: true,
                streaming: false
            }
        );
    }
);

test(
    "capability requirements reject non-boolean values",
    () => {
        assert.throws(
            () => new SamuelCapabilityRequirement({
                chat: "yes"
            }),
            /must be boolean/
        );
    }
);

// =====================================
// Response Contract
// =====================================

test(
    "response preserves Samuel identity and provider result",
    () => {
        const result = {
            message: "Hello from provider",
            model: "test-model",
            usage: {
                tokens: 12
            }
        };

        const response = new SamuelResponse({
            requestId: "request-001",
            identity: "Samuel",
            provider: "TestProvider",
            result
        });

        assert.equal(response.requestId, "request-001");
        assert.equal(response.identity, "Samuel");
        assert.equal(response.provider, "TestProvider");
        assert.equal(response.result, result);
        assert.equal(response.result.message, "Hello from provider");
    }
);

test(
    "response serializes its public contract",
    () => {
        const response = new SamuelResponse({
            requestId: "request-002",
            identity: "Samuel",
            provider: "TestProvider",
            result: {
                message: "Completed"
            },
            metadata: {
                source: "test"
            },
            execution: {
                executionId: "execution-002",
                status: "completed"
            }
        });

        assert.deepEqual(
            response.toJSON(),
            {
                requestId: "request-002",
                identity: "Samuel",
                provider: "TestProvider",
                result: {
                    message: "Completed"
                },
                metadata: {
                    source: "test"
                },
                execution: {
                    executionId: "execution-002",
                    status: "completed"
                }
            }
        );
    }
);

test(
    "response freezes its top-level metadata and instance",
    () => {
        const response = new SamuelResponse({
            metadata: {
                source: "test"
            }
        });

        assert.ok(Object.isFrozen(response));
        assert.ok(Object.isFrozen(response.metadata));
    }
);

// =====================================
// Execution Context
// =====================================

test(
    "execution context preserves request and trace correlation",
    () => {
        const context = new SamuelExecutionContext({
            requestId: "request-003",
            traceId: "trace-003",
            provider: "TestProvider",
            metadata: {
                source: "contract-test"
            }
        });

        const serialized = context.toJSON();

        assert.equal(serialized.requestId, "request-003");
        assert.equal(serialized.traceId, "trace-003");
        assert.equal(serialized.provider, "TestProvider");
        assert.equal(serialized.status, "running");
        assert.ok(serialized.executionId);
    }
);

// =====================================
// Orchestrator Boundary
// =====================================

test(
    "orchestrator sends only normalized input to provider and preserves provider result",
    async () => {
        let receivedInput;

        const providerResult = Object.freeze({
            providerSpecificField: "preserved",
            message: "Completed"
        });

        const provider = {
            name: "ContractTestProvider",

            async execute(input) {
                receivedInput = input;
                return providerResult;
            }
        };

        const observerRegistry = {
            async notify() {
                return [];
            }
        };

        const orchestrator = new SamuelOrchestrator(
            provider,
            observerRegistry
        );

        const request = new SamuelRequest(
            "  Hello Samuel  ",
            {
                requestId: "request-004",
                traceId: "trace-004",
                source: "contract-test",
                metadata: {
                    channel: "test"
                }
            }
        );

        const response = await orchestrator.process(request);

        assert.equal(receivedInput, "Hello Samuel");
        assert.equal(response.identity, "Samuel");
        assert.equal(response.provider, "ContractTestProvider");
        assert.equal(response.requestId, "request-004");
        assert.equal(response.result, providerResult);

        assert.equal(
            response.execution.requestId,
            response.requestId
        );

        assert.equal(
            response.execution.traceId,
            "trace-004"
        );

        assert.equal(
            response.execution.status,
            "completed"
        );

        assert.ok(response.execution.executionId);
    }
);
