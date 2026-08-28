// =====================================
// Samuel Provider Capability Requirement
// PEMTS Atlas
// =====================================

class SamuelProviderCapabilityRequirement {

    constructor(requirements = {}) {

        if (
            !requirements ||
            typeof requirements !== "object" ||
            Array.isArray(requirements)
        ) {

            throw new Error(
                "Samuel capability requirement must be an object."
            );

        }

        this.requirements = {};

        for (
            const [key, value]
            of Object.entries(requirements)
        ) {

            if (
                typeof value !== "boolean"
            ) {

                throw new Error(
                    `Samuel capability requirement must be boolean: ${key}`
                );

            }

            this.requirements[key] =
                value;

        }

        Object.freeze(
            this.requirements
        );

        Object.freeze(this);

    }

    // =====================================
    // Check Provider Capabilities
    // =====================================

    matches(capabilities = {}) {

        if (
            !capabilities ||
            typeof capabilities !== "object" ||
            Array.isArray(capabilities)
        ) {

            return false;

        }

        for (
            const [key, required]
            of Object.entries(
                this.requirements
            )
        ) {

            if (
                required === true &&
                capabilities[key] !== true
            ) {

                return false;

            }

        }

        return true;

    }

    // =====================================
    // Serialization
    // =====================================

    toJSON() {

        return {
            ...this.requirements
        };

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelProviderCapabilityRequirement;
