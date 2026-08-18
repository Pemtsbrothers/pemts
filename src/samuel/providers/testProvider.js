// =====================================
// Samuel Test Provider
// PEMTS Atlas
// =====================================

const AIProvider = require("./provider");

// =====================================
// Test Provider
// =====================================

class TestProvider extends AIProvider {

    constructor() {

        super("TestProvider");

    }

    // =====================================
    // Execute Request
    // =====================================

    async execute(request) {

        if (
            typeof request !== "string" ||
            request.trim().length === 0
        ) {

            throw new Error(
                "TestProvider requires a non-empty request."
            );

        }

        return {

            message:
                "TestProvider received request.",

            request

        };

    }

}

// =====================================
// Exports
// =====================================

module.exports = TestProvider;