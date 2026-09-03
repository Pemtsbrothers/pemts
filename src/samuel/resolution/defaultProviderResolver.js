// =====================================
// Samuel Default Provider Resolver
// PEMTS Atlas
// =====================================

const SamuelProviderResolver =
    require("./providerResolver");

const SamuelProviderSelection =
    require("../selection/providerSelection");

const SamuelProviderRouter =
    require("../routing/providerRouter");

// =====================================
// Default Provider Resolver
// =====================================

class SamuelDefaultProviderResolver
    extends SamuelProviderResolver {

    constructor(
        providerSelection,
        providerRouter
    ) {

        super();

        if (
            !(
                providerSelection instanceof
                SamuelProviderSelection
            )
        ) {

            throw new Error(
                "Samuel provider resolver requires a provider selection."
            );

        }

        if (
            !(
                providerRouter instanceof
                SamuelProviderRouter
            )
        ) {

            throw new Error(
                "Samuel provider resolver requires a provider router."
            );

        }

        this.providerSelection =
            providerSelection;

        this.providerRouter =
            providerRouter;

    }

    // =====================================
    // Resolve Provider
    // =====================================

    resolve(request = null) {

        const selectedProviderKey =
            this.providerSelection.select(
                request,
                this.providerRouter.listDefinitions()
            );

        return this.providerRouter.resolve(
            selectedProviderKey
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelDefaultProviderResolver;
