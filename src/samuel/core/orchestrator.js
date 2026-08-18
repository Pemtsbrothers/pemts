// =====================================
// Samuel AI Orchestrator
// =====================================

const identity = require("./identity");

// =====================================
// Orchestrator
// =====================================

class SamuelOrchestrator {

    constructor(provider) {

        if (!provider) {

            throw new Error(
                "An AI provider is required."
            );

        }

        if (
            typeof provider.execute !== "function"
        ) {

            throw new Error(
                "Provider must implement execute()."
            );

        }

        this.identity = identity;
        this.provider = provider;

    }

    // =====================================
    // Process Request
    // =====================================

    async process(request) {

        if (
            request === undefined ||
            request === null
        ) {

            throw new Error(
                "A request is required."
            );

        }

        const result =
            await this.provider.execute(request);

        return {

            identity: this.identity.name,

            provider: this.provider.getName
                ? this.provider.getName()
                : this.provider.name,

            result

        };

    }

}

module.exports = SamuelOrchestrator;