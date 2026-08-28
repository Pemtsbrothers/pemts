// =====================================
// Samuel Provider Capability Contract
// PEMTS Atlas
// =====================================

class SamuelProviderCapability {

    // =====================================
    // Describe Provider Capabilities
    // =====================================

    describe(provider) {

        throw new Error(
            "Samuel provider capability must implement describe()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderCapability;