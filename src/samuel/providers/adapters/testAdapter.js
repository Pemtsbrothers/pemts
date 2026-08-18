// =====================================
// Samuel Test Provider Adapter
// PEMTS Atlas
// =====================================

const ProviderAdapter = require("./adapter");

// =====================================
// Test Adapter
// =====================================

class TestAdapter extends ProviderAdapter {

    constructor() {

        super("TestAdapter");

    }

    // =====================================
    // Execute Provider Request
    // =====================================

    async execute(request) {

        if (
            typeof request !== "string" ||
            request.trim().length === 0
        ) {

            throw new Error(
                "TestAdapter requires a non-empty request."
            );

        }

        return {

            provider: this.getName(),

            message:
                "TestAdapter successfully processed the request.",

            request

        };

    }

}

// =====================================
// Exports
// =====================================

module.exports = TestAdapter;