// =====================================
// Samuel Default Provider Selection
// PEMTS Atlas
// =====================================

const SamuelProviderSelection =
    require("./providerSelection");

// =====================================
// Default Provider Selection
// =====================================

class SamuelDefaultProviderSelection
    extends SamuelProviderSelection {

    constructor(providerKey) {

        super();

        if (
            typeof providerKey !== "string" ||
            providerKey.trim() === ""
        ) {

            throw new Error(
                "Samuel default provider selection requires a provider key."
            );

        }

        this.providerKey =
            providerKey
                .trim()
                .toLowerCase();

    }

    // =====================================
    // Select Provider Key
    // =====================================

    select(
        request,
        availableDefinitions = []
    ) {

        if (
            !Array.isArray(
                availableDefinitions
            )
        ) {

            throw new Error(
                "Samuel provider selection requires provider definitions."
            );

        }

        if (
            availableDefinitions.length === 0
        ) {

            throw new Error(
                "Samuel provider selection requires at least one provider definition."
            );

        }

        const normalizedKeys =
            availableDefinitions
                .filter(
                    definition =>
                        definition &&
                        typeof definition.key === "string"
                )
                .map(
                    definition =>
                        definition.key
                            .trim()
                            .toLowerCase()
                );

        if (
            !normalizedKeys.includes(
                this.providerKey
            )
        ) {

            throw new Error(
                `Samuel selected provider is not available: ${this.providerKey}`
            );

        }

        return this.providerKey;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelDefaultProviderSelection;
