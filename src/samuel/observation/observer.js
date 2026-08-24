// =====================================
// Samuel Execution Observer Contract
// PEMTS Atlas
// =====================================

class SamuelExecutionObserver {

    // =====================================
    // Observe Execution Event
    // =====================================

    async observe(event) {

        if (!event) {

            throw new Error(
                "Samuel execution observer requires an event."
            );

        }

        throw new Error(
            "Samuel execution observer must implement observe()."
        );

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelExecutionObserver;