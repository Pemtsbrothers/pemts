// =====================================
// Samuel AI Orchestrator
// PEMTS Atlas
// =====================================

const identity =
    require("./identity");

const SamuelRequest =
    require("../contracts/request");

const SamuelResponse =
    require("../contracts/response");

const SamuelExecutionContext =
    require("../context/executionContext");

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

        this.identity =
            identity;

        this.provider =
            provider;

    }

    // =====================================
    // Normalize Request
    // =====================================

    normalizeRequest(request) {

        if (
            request instanceof SamuelRequest
        ) {

            return request;

        }

        return new SamuelRequest(
            request
        );

    }

    // =====================================
    // Create Execution Context
    // =====================================

    createExecutionContext(request) {

        const provider =
            this.provider.getName
                ? this.provider.getName()
                : this.provider.name;

        return new SamuelExecutionContext({

            requestId:
                request.requestId,

            provider,

            metadata:
                request.metadata

        });

    }

    // =====================================
    // Process Request
    // =====================================

    async process(request) {

        const normalizedRequest =
            this.normalizeRequest(request);

        const executionContext =
            this.createExecutionContext(
                normalizedRequest
            );

        const result =
            await this.provider.execute(
                normalizedRequest.input
            );

        return new SamuelResponse({

            requestId:
                normalizedRequest.requestId,

            identity:
                this.identity.name,

            provider:
                this.provider.getName
                    ? this.provider.getName()
                    : this.provider.name,

            result,

            metadata:
                normalizedRequest.metadata,

            execution:
                executionContext.toJSON()

        });

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelOrchestrator;