// =====================================
// Samuel Adapter Provider
// PEMTS Atlas
// =====================================

const AIProvider = require("./provider");

// =====================================
// Adapter-backed Provider
// =====================================

class AdapterProvider extends AIProvider {

    constructor(adapter) {

        if (!adapter) {

            throw new Error(
                "A provider adapter is required."
            );

        }

        if (
            typeof adapter.execute !== "function"
        ) {

            throw new Error(
                "Provider adapter must implement execute()."
            );

        }

        if (
            typeof adapter.getName !== "function"
        ) {

            throw new Error(
                "Provider adapter must implement getName()."
            );

        }

        super(adapter.getName());

        this.adapter = adapter;

    }

    // =====================================
    // Execute Request
    // =====================================

    async execute(request) {

        return await this.adapter.execute(request);

    }

}

module.exports = AdapterProvider;