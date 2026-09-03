// =====================================
// Samuel Provider Resolver Contract
// PEMTS Atlas
// =====================================

class SamuelProviderResolver {

    // =====================================
    // Resolve Provider
    // =====================================

    resolve(request = null) {

        throw new Error(
            "Samuel provider resolver must implement resolve()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderResolver;
