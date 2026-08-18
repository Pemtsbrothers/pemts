// =====================================
// Samuel AI Provider Interface
// =====================================

class AIProvider {

    constructor(name) {

        if (!name) {
            throw new Error("Provider name is required.");
        }

        this.name = name;

    }

    // =====================================
    // Provider Metadata
    // =====================================

    getName() {

        return this.name;

    }

    // =====================================
    // Execute AI Request
    // =====================================

    async execute() {

        throw new Error(
            `${this.name} provider must implement execute().`
        );

    }

}

module.exports = AIProvider;