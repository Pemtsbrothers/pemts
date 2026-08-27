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

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderRouter;