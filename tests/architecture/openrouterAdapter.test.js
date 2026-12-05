// =====================================
// Samuel OpenRouter Adapter Fitness Tests
// PEMTS Atlas
// =====================================

const assert = require("node:assert/strict");

const {
    test
} = require("node:test");

const OpenRouterAdapter =
    require("../../src/samuel/providers/adapters/openrouterAdapter");

const {
    ProviderError,
    PROVIDER_ERROR_CODES
} = require("../../src/samuel/errors/providerError");

// =====================================
// Test Configuration
// =====================================

function configureEnvironment(t, overrides = {}) {
    const keys = [
        "SAMUEL_PROVIDER",
        "SAMUEL_MODEL",
        "SAMUEL_PROVIDER_TIMEOUT",
        "OPENROUTER_API_KEY"
    ];

    const previous = {};

    for (const key of keys) {
        previous[key] = process.env[key];

        if (Object.hasOwn(overrides, key)) {
            if (overrides[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = overrides[key];
            }
        }
    }

    t.after(() => {
        for (const key of keys) {
            if (previous[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = previous[key];
            }
        }
    });
}

function validConfiguration(t, overrides = {}) {
    configureEnvironment(t, {
        SAMUEL_PROVIDER: "openrouter",
        SAMUEL_MODEL: "test-model",
        SAMUEL_PROVIDER_TIMEOUT: "30000",
        OPENROUTER_API_KEY: "test-key-not-a-real-secret",
        ...overrides
    });
}

function mockResponse(t, response) {
    return t.mock.method(
        globalThis,
        "fetch",
        async () => response
    );
}

function providerError(code, status = null) {
    return (error) => {
        assert.ok(error instanceof ProviderError);
        assert.equal(error.code, code);
        assert.equal(error.provider, "OpenRouter");

        if (status !== null) {
            assert.equal(error.status, status);
        }

        return true;
    };
}

// =====================================
// Configuration and Request Validation
// =====================================

test(
    "OpenRouter adapter exposes its provider identity",
    (t) => {
        validConfiguration(t);

        const adapter = new OpenRouterAdapter();

        assert.equal(adapter.getName(), "OpenRouter");
    }
);

test(
    "OpenRouter rejects invalid requests before making network calls",
    async (t) => {
        validConfiguration(t);

        const fetchMock = mockResponse(t, {
            ok: true,
            status: 200,
            json: async () => ({})
        });

        const adapter = new OpenRouterAdapter();

        for (const request of ["", "   ", null, {}, 123]) {
            await assert.rejects(
                adapter.execute(request),
                providerError(PROVIDER_ERROR_CODES.REQUEST)
            );
        }

        assert.equal(fetchMock.mock.callCount(), 0);
    }
);

test(
    "OpenRouter requires an API key before making network calls",
    async (t) => {
        validConfiguration(t, {
            OPENROUTER_API_KEY: undefined
        });

        const fetchMock = mockResponse(t, {});
        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            providerError(PROVIDER_ERROR_CODES.CONFIGURATION)
        );

        assert.equal(fetchMock.mock.callCount(), 0);
    }
);

test(
    "OpenRouter requires a model before making network calls",
    async (t) => {
        validConfiguration(t, {
            SAMUEL_MODEL: ""
        });

        const fetchMock = mockResponse(t, {});
        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            providerError(PROVIDER_ERROR_CODES.CONFIGURATION)
        );

        assert.equal(fetchMock.mock.callCount(), 0);
    }
);

// =====================================
// Successful Provider Execution
// =====================================

test(
    "OpenRouter sends the expected request and normalizes a successful response",
    async (t) => {
        validConfiguration(t);

        let receivedUrl;
        let receivedOptions;

        const fetchMock = t.mock.method(
            globalThis,
            "fetch",
            async (url, options) => {
                receivedUrl = url;
                receivedOptions = options;

                return {
                    ok: true,
                    status: 200,
                    json: async () => ({
                        model: "test-model-returned",
                        choices: [
                            {
                                message: {
                                    content: "Hello from the test provider."
                                }
                            }
                        ],
                        usage: {
                            prompt_tokens: 5,
                            completion_tokens: 7
                        }
                    })
                };
            }
        );

        const adapter = new OpenRouterAdapter();
        const result = await adapter.execute("Hello Samuel");

        assert.equal(fetchMock.mock.callCount(), 1);

        assert.equal(
            receivedUrl,
            "https://openrouter.ai/api/v1/chat/completions"
        );

        assert.equal(receivedOptions.method, "POST");

        assert.equal(
            receivedOptions.headers["Content-Type"],
            "application/json"
        );

        assert.equal(
            receivedOptions.headers.Authorization,
            "Bearer test-key-not-a-real-secret"
        );

        assert.deepEqual(
            JSON.parse(receivedOptions.body),
            {
                model: "test-model",
                messages: [
                    {
                        role: "user",
                        content: "Hello Samuel"
                    }
                ]
            }
        );

        assert.equal(result.provider, "OpenRouter");
        assert.equal(result.model, "test-model-returned");
        assert.equal(result.message, "Hello from the test provider.");

        assert.deepEqual(result.usage, {
            prompt_tokens: 5,
            completion_tokens: 7
        });
    }
);

test(
    "OpenRouter falls back to configured model and null usage when omitted",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: true,
            status: 200,
            json: async () => ({
                choices: [
                    {
                        message: {
                            content: "Response without optional metadata."
                        }
                    }
                ]
            })
        });

        const adapter = new OpenRouterAdapter();
        const result = await adapter.execute("Hello Samuel");

        assert.equal(result.model, "test-model");
        assert.equal(result.usage, null);
    }
);

// =====================================
// HTTP Error Mapping
// =====================================

test(
    "OpenRouter maps authentication failures to the authentication error code",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: false,
            status: 401,
            json: async () => ({
                error: {
                    message: "Invalid test credentials."
                }
            })
        });

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            (error) => {
                assert.ok(error instanceof ProviderError);
                assert.equal(
                    error.code,
                    PROVIDER_ERROR_CODES.AUTHENTICATION
                );
                assert.equal(error.status, 401);
                assert.equal(error.message, "Invalid test credentials.");
                return true;
            }
        );
    }
);

test(
    "OpenRouter maps rate limits to the rate-limited error code",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: false,
            status: 429,
            json: async () => ({
                error: {
                    message: "Rate limit reached."
                }
            })
        });

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            (error) => {
                assert.ok(error instanceof ProviderError);
                assert.equal(
                    error.code,
                    PROVIDER_ERROR_CODES.RATE_LIMITED
                );
                assert.equal(error.status, 429);
                return true;
            }
        );
    }
);

test(
    "OpenRouter maps other HTTP failures to request errors",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: false,
            status: 500,
            json: async () => ({
                error: {
                    message: "Test server failure."
                }
            })
        });

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            (error) => {
                assert.ok(error instanceof ProviderError);
                assert.equal(error.code, PROVIDER_ERROR_CODES.REQUEST);
                assert.equal(error.status, 500);
                assert.equal(error.message, "Test server failure.");
                return true;
            }
        );
    }
);

// =====================================
// Response Validation
// =====================================

test(
    "OpenRouter rejects invalid JSON responses",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: true,
            status: 200,
            json: async () => {
                throw new Error("Invalid JSON");
            }
        });

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            providerError(PROVIDER_ERROR_CODES.BAD_RESPONSE)
        );
    }
);

test(
    "OpenRouter rejects responses without usable message content",
    async (t) => {
        validConfiguration(t);

        mockResponse(t, {
            ok: true,
            status: 200,
            json: async () => ({
                choices: [
                    {
                        message: {
                            content: "   "
                        }
                    }
                ]
            })
        });

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            providerError(PROVIDER_ERROR_CODES.BAD_RESPONSE)
        );
    }
);

// =====================================
// Network and Timeout Behaviour
// =====================================

test(
    "OpenRouter converts network failures into provider request errors",
    async (t) => {
        validConfiguration(t);

        t.mock.method(
            globalThis,
            "fetch",
            async () => {
                throw new Error("Simulated network failure.");
            }
        );

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            (error) => {
                assert.ok(error instanceof ProviderError);
                assert.equal(error.code, PROVIDER_ERROR_CODES.REQUEST);
                assert.equal(error.message, "Simulated network failure.");
                return true;
            }
        );
    }
);

test(
    "OpenRouter converts aborted requests into timeout errors",
    async (t) => {
        validConfiguration(t, {
            SAMUEL_PROVIDER_TIMEOUT: "10"
        });

        t.mock.method(
            globalThis,
            "fetch",
            async (url, options) => {
                return new Promise((resolve, reject) => {
                    options.signal.addEventListener(
                        "abort",
                        () => {
                            const error = new Error("Request aborted.");
                            error.name = "AbortError";
                            reject(error);
                        },
                        { once: true }
                    );
                });
            }
        );

        const adapter = new OpenRouterAdapter();

        await assert.rejects(
            adapter.execute("Hello Samuel"),
            providerError(PROVIDER_ERROR_CODES.TIMEOUT)
        );
    }
);
