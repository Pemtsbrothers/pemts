// =====================================
// Samuel Capability Provider Selection
// PEMTS Atlas
// =====================================

const SamuelProviderSelection =
    require("./providerSelection");

const SamuelProviderCapabilityRequirement =
    require("./providerCapabilityRequirement");

// =====================================
// Capability Provider Selection
// =====================================

class SamuelCapabilityProviderSelection
    extends SamuelProviderSelection {

    constructor({
        preferredProvider = null,
        requirements = {}
    } = {}) {

        super();

        this.preferredProvider =
            preferredProvider === null
                ? null
                : String(preferredProvider)
                    .trim()
                    .toLowerCase();

        this.requirement =
            new SamuelProviderCapabilityRequirement(
                requirements
            );

    }

    // =====================================
    // Select Provider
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
                "Samuel capability selection requires provider definitions."
            );

        }

        if (
            availableDefinitions.length === 0
        ) {

            throw new Error(
                "Samuel capability selection requires at least one provider."
            );

        }

        const matchingDefinitions =
            availableDefinitions.filter(
                definition => {

                    if (
                        !definition ||
                        typeof definition.key !== "string"
                    ) {

                        return false;

                    }

                    return this.requirement.matches(
                        definition.capabilities?.capabilities ||
                        definition.capabilities ||
                        {}
                    );

                }
            );

        if (
            matchingDefinitions.length === 0
        ) {

            throw new Error(
                "Samuel no provider satisfies the requested capabilities."
            );

        }

        // =====================================
        // Preferred Provider
        // =====================================

        if (
            this.preferredProvider
        ) {

            const preferred =
                matchingDefinitions.find(
                    definition =>
                        definition.key
                            .trim()
                            .toLowerCase() ===
                        this.preferredProvider
                );

            if (preferred) {

                return preferred.key
                    .trim()
                    .toLowerCase();

            }

        }

        // =====================================
        // Deterministic Fallback
        // =====================================

        return matchingDefinitions[0]
            .key
            .trim()
            .toLowerCase();

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelCapabilityProviderSelection;
