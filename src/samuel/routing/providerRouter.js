// =====================================
// Samuel Provider Router Contract
// PEMTS Atlas
// =====================================

class SamuelProviderRouter {

    // =====================================
    // Resolve Provider
    // =====================================

    resolve(providerKey) {

        throw new Error(
            "Samuel provider router must implement resolve()."
        );

    }

    // =====================================
    // Resolve Provider Definition
    // =====================================

    resolveDefinition(providerKey) {

        throw new Error(
            "Samuel provider router must implement resolveDefinition()."
        );

    }

    // =====================================
    // Register Provider
    // =====================================

    register(
        providerKey,
        provider
    ) {

        throw new Error(
            "Samuel provider router must implement register()."
        );

    }

    // =====================================
    // Register Provider Definition
    // =====================================

    registerDefinition(definition) {

        throw new Error(
            "Samuel provider router must implement registerDefinition()."
        );

    }

    // =====================================
    // Unregister Provider
    // =====================================

    unregister(providerKey) {

        throw new Error(
            "Samuel provider router must implement unregister()."
        );

    }

    // =====================================
    // Check Provider
    // =====================================

    has(providerKey) {

        throw new Error(
            "Samuel provider router must implement has()."
        );

    }

    // =====================================
    // List Providers
    // =====================================

    list() {

        throw new Error(
            "Samuel provider router must implement list()."
        );

    }

    // =====================================
    // List Provider Definitions
    // =====================================

    listDefinitions() {

        throw new Error(
            "Samuel provider router must implement listDefinitions()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderRouter;