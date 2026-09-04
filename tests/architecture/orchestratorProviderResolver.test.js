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
