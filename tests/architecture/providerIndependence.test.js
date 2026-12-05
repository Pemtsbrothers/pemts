// =====================================
// Samuel Provider Independence Fitness
// PEMTS Atlas
// =====================================

const assert =
    require("node:assert/strict");

const fs =
    require("node:fs");

const path =
    require("node:path");

const {
    test
} =
    require("node:test");

const SamuelOrchestrator =
    require("../../src/samuel/core/orchestrator");

const SamuelProviderResolver =
    require("../../src/samuel/resolution/providerResolver");

// =====================================
// Source Inspection Helpers
// =====================================

const projectRoot =
    path.resolve(__dirname, "../..");

function readSource(relativePath) {

    return fs.readFileSync(
        path.join(projectRoot, relativePath),
        "utf8"
    );

}

function extractRequiredModules(source) {

    return Array.from(
        source.matchAll(
            /require\(\s*["']([^"']+)["']\s*\)/g
        ),
        match => match[1]
    );

}

// =====================================
// Dependency Boundary Tests
// =====================================

test(
    "Samuel orchestrator imports the provider resolver contract",
    () => {

        const source =
            readSource(
                "src/samuel/core/orchestrator.js"
            );

        const dependencies =
            extractRequiredModules(source);

        assert.ok(
            dependencies.includes(
                "../resolution/providerResolver"
            )
        );

        assert.ok(
            !dependencies.includes(
                "../resolution/defaultProviderResolver"
            )
        );

    }
);

test(
    "Samuel core does not directly import provider implementations",
    () => {

        const sourceFiles = [

            "src/samuel/core/orchestrator.js",
            "src/samuel/composition/createSamuel.js"

        ];

        const coreSource =
            readSource(sourceFiles[0]);

        const dependencies =
            extractRequiredModules(coreSource);

        const forbiddenDependencies =
            dependencies.filter(
                dependency =>
                    dependency.includes("/providers/") ||
                    dependency.includes("/adapters/") ||
                    dependency.includes("/factory/") ||
                    dependency.endsWith("/config")
            );

        assert.deepEqual(
            forbiddenDependencies,
            []
        );

    }
);

test(
    "default provider resolver depends on abstractions rather than provider adapters",
    () => {

        const source =
            readSource(
                "src/samuel/resolution/defaultProviderResolver.js"
            );

        const dependencies =
            extractRequiredModules(source);

        assert.ok(
            dependencies.includes(
                "./providerResolver"
            )
        );

        assert.ok(
            dependencies.includes(
                "../selection/providerSelection"
            )
        );

        assert.ok(
            dependencies.includes(
                "../routing/providerRouter"
            )
        );

        assert.equal(
            dependencies.some(
                dependency =>
                    dependency.includes("/providers/") ||
                    dependency.includes("/adapters/") ||
                    dependency.includes("/factory/")
            ),
            false
        );

    }
);

test(
    "composition root owns concrete provider factory wiring",
    () => {

        const source =
            readSource(
                "src/samuel/composition/createSamuel.js"
            );

        const dependencies =
            extractRequiredModules(source);

        assert.ok(
            dependencies.includes(
                "../providers/factory/providerFactory"
            )
        );

        assert.ok(
            dependencies.includes(
                "../resolution/defaultProviderResolver"
            )
        );

        assert.ok(
            dependencies.includes(
                "../core/orchestrator"
            )
        );

    }
);

// =====================================
// Runtime Provider Substitution
// =====================================

test(
    "orchestrator executes through a replacement provider without implementation changes",
    async () => {

        let activeProvider = {

            name:
                "original-provider",

            async execute(input) {

                return {

                    provider:
                        this.name,

                    input

                };

            }

        };

        const replacementProvider = {

            name:
                "replacement-provider",

            async execute(input) {

                return {

                    provider:
                        this.name,

                    input

                };

            }

        };

        class MutableProviderResolver
            extends SamuelProviderResolver {

            resolve() {

                return activeProvider;

            }

        }

        const observerRegistry = {

            async notify() {

                return [];

            }

        };

        const resolver =
            new MutableProviderResolver();

        const orchestrator =
            new SamuelOrchestrator(
                activeProvider,
                observerRegistry,
                null,
                resolver
            );

        const originalResponse =
            await orchestrator.process(
                "Hello Samuel"
            );

        assert.equal(
            originalResponse.identity,
            "Samuel"
        );

        assert.equal(
            originalResponse.provider,
            "original-provider"
        );

        assert.equal(
            originalResponse.result.provider,
            "original-provider"
        );

        activeProvider =
            replacementProvider;

        const replacementResponse =
            await orchestrator.process(
                "Hello Samuel"
            );

        assert.equal(
            replacementResponse.identity,
            "Samuel"
        );

        assert.equal(
            replacementResponse.provider,
            "replacement-provider"
        );

        assert.equal(
            replacementResponse.result.provider,
            "replacement-provider"
        );

        assert.equal(
            replacementResponse.result.input,
            "Hello Samuel"
        );

    }
);
