// =====================================
// Samuel Provider Adapter Fitness Tests
// PEMTS Atlas
// =====================================

const assert = require("node:assert/strict");

const {
    test
} = require("node:test");

const ProviderAdapter =
    require("../../src/samuel/providers/adapters/adapter");

const TestAdapter =
    require("../../src/samuel/providers/adapters/testAdapter");

const AdapterProvider =
    require("../../src/samuel/providers/adapterProvider");

const {
    createProvider,
    createProviderCapability,
    createProviderDefinition
} = require("../../src/samuel/providers/factory/providerFactory");

// =====================================
// Adapter Contract
// =====================================

test(
    "provider adapter exposes its configured name",
    () => {
        const adapter = new ProviderAdapter("Example");

        assert.equal(adapter.getName(), "Example");
    }
);

test(
    "provider adapter requires a name",
    () => {
        assert.throws(
            () => new ProviderAdapter(""),
            /name is required/
        );
    }
);

test(
    "base adapter requires execute implementation",
    async () => {
        const adapter = new ProviderAdapter("Example");

        await assert.rejects(
            adapter.execute(),
            /must implement execute/
        );
    }
);

// =====================================
// Adapter Provider Boundary
// =====================================

test(
    "adapter provider rejects missing or incomplete adapters",
    () => {
        assert.throws(
            () => new AdapterProvider(),
            /adapter is required/
        );

        assert.throws(
            () => new AdapterProvider({
                getName() {
                    return "Incomplete";
                }
            }),
            /implement execute/
        );

        assert.throws(
            () => new AdapterProvider({
                execute() {}
            }),
            /implement getName/
        );
    }
);

test(
    "adapter provider delegates requests and returns adapter results",
    async () => {
        const expectedResult = {
            provider: "Example",
            message: "Processed"
        };

        let receivedRequest;

        const adapter = {
            getName() {
                return "Example";
            },

            async execute(request) {
                receivedRequest = request;
                return expectedResult;
            }
        };

        const provider = new AdapterProvider(adapter);
        const request = "Hello Samuel";

        const result = await provider.execute(request);

        assert.equal(provider.getName(), "Example");
        assert.equal(receivedRequest, request);
        assert.equal(result, expectedResult);
    }
);

// =====================================
// Test Adapter
// =====================================

test(
    "test adapter processes a valid request",
    async () => {
        const adapter = new TestAdapter();
        const request = "Hello Samuel";

        const result = await adapter.execute(request);

        assert.equal(result.provider, "TestAdapter");
        assert.equal(result.request, request);
        assert.equal(typeof result.message, "string");
    }
);

test(
    "test adapter rejects empty or non-string requests",
    async () => {
        const adapter = new TestAdapter();

        await assert.rejects(
            adapter.execute(""),
            /non-empty request/
        );

        await assert.rejects(
            adapter.execute("   "),
            /non-empty request/
        );

        await assert.rejects(
            adapter.execute({ prompt: "Hello" }),
            /non-empty request/
        );
    }
);

// =====================================
// Provider Factory
// =====================================

test(
    "provider factory creates the configured test provider",
    () => {
        const previousProvider = process.env.SAMUEL_PROVIDER;

        try {
            process.env.SAMUEL_PROVIDER = "test";

            const provider = createProvider();

            assert.equal(provider.getName(), "TestAdapter");
        } finally {
            if (previousProvider === undefined) {
                delete process.env.SAMUEL_PROVIDER;
            } else {
                process.env.SAMUEL_PROVIDER = previousProvider;
            }
        }
    }
);

test(
    "provider factory rejects unsupported provider implementations",
    () => {
        const previousProvider = process.env.SAMUEL_PROVIDER;

        try {
            process.env.SAMUEL_PROVIDER = "openai";

            assert.throws(
                () => createProvider(),
                /OpenAI provider is not implemented/
            );
        } finally {
            if (previousProvider === undefined) {
                delete process.env.SAMUEL_PROVIDER;
            } else {
                process.env.SAMUEL_PROVIDER = previousProvider;
            }
        }
    }
);

test(
    "provider capability factory describes declared capabilities",
    () => {
        const capability =
            createProviderCapability("test");

        const provider = {
            getName() {
                return "TestAdapter";
            },

            async execute() {
                return {};
            }
        };

        assert.deepEqual(
            capability.describe(provider),
            {
                provider: "TestAdapter",
                capabilities: {
                    chat: true,
                    text: true,
                    streaming: false
                }
            }
        );
    }
);

test(
    "provider definition composes provider and capabilities",
    () => {
        const previousProvider = process.env.SAMUEL_PROVIDER;

        try {
            process.env.SAMUEL_PROVIDER = "test";

            const definition = createProviderDefinition();

            assert.equal(definition.key, "test");
            assert.equal(
                definition.provider.getName(),
                "TestAdapter"
            );

            assert.deepEqual(
                definition.capabilities.capabilities,
                {
                    chat: true,
                    text: true,
                    streaming: false
                }
            );
        } finally {
            if (previousProvider === undefined) {
                delete process.env.SAMUEL_PROVIDER;
            } else {
                process.env.SAMUEL_PROVIDER = previousProvider;
            }
        }
    }
);
