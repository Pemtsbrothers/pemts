// =====================================
// Samuel Provider Adapter
// PEMTS Atlas
// =====================================

class ProviderAdapter {

    constructor(name) {

        if (!name) {
            throw new Error(
                "Provider adapter name is required."
            );
        }

        this.name = name;

    }

    // =====================================
    // Adapter Metadata
    // =====================================

    getName() {

        return this.name;

    }

    // =====================================
    // Execute Provider Request
    // =====================================

    async execute() {

        throw new Error(
            `${this.name} adapter must implement execute().`
        );

    }

}

module.exports = ProviderAdapter;