// =====================================
// Samuel Provider Selection Contract
// PEMTS Atlas
// =====================================

class SamuelProviderSelection {

    // =====================================
    // Select Provider Key
    // =====================================

    select(request, availableProviders = []) {

        throw new Error(
            "Samuel provider selection must implement select()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderSelection;