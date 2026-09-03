// =====================================
// Samuel Provider Resolver Fitness Test
// PEMTS Atlas
// =====================================

const assert =
    require("node:assert/strict");

const {
    test
} =
    require("node:test");

const SamuelRequest =
    require("../../src/samuel/contracts/request");

const SamuelCapabilityProviderSelection =
    require("../../src/samuel/selection/capabilityProviderSelection");

const SamuelInMemoryProviderRouter =
    require("../../src/samuel/routing/inMemoryProviderRouter");

const SamuelDefaultProviderResolver =
    require("../../src/samuel/resolution/defaultProviderResolver");

// =====================================
// Test Providers
// =====================================

const chatProvider = {

    name:
        "chat-provider",

    async execute(request) {

        return {
            provider:
                this.name,

            request

        };

    }

};

const textProvider = {

    name:
        "text-provider",

    async execute(request) {

        return {
            provider:
                this.name,

            request

        };

    }

};

// =====================================
// Provider Definitions
// =====================================

const providerDefinitions = [

    {

        key:
            "chat-provider",

        provider:
            chatProvider,

        capabilities: {

            provider:
                "ChatProvider",

            capabilities: {

                chat:
                    true,

                text:
                    true,

                streaming:
                    false

            }

        }

    },

    {

        key:
            "text-provider",

        provider:
            textProvider,

        capabilities: {

            provider:
                "TextProvider",

            capabilities: {

                chat:
                    false,

                text:
                    true,

                streaming:
                    false

            }

        }

    }

];

// =====================================
// Fitness Test
// =====================================

test(
    "resolver coordinates capability selection and provider routing",
    () => {

        const providerRouter =
            new SamuelInMemoryProviderRouter();

        for (
            const definition
            of providerDefinitions
        ) {

            providerRouter.registerDefinition(
                definition
            );

        }

        const providerSelection =
            new SamuelCapabilityProviderSelection();

        const providerResolver =
            new SamuelDefaultProviderResolver(
                providerSelection,
                providerRouter
            );

        const request =
            new SamuelRequest(
                "Hello Samuel",
                {

                    capabilityRequirement: {

                        chat:
                            true

                    }

                }
            );

        const resolvedProvider =
            providerResolver.resolve(
                request
            );

        assert.equal(
            resolvedProvider,
            chatProvider
        );

        assert.equal(
            resolvedProvider.name,
            "chat-provider"
        );

    }
);

