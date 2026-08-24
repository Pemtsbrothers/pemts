// =====================================
// Samuel Execution Observer Registry
// PEMTS Atlas
// =====================================

const SamuelExecutionObserver =
    require("./observer");

const {
    SamuelObservationResult,
    OBSERVATION_STATUS
} = require("./observationResult");

// =====================================
// Observer Registry
// =====================================

class SamuelObserverRegistry {

    constructor(observers = []) {

        this.observers = [];

        if (!Array.isArray(observers)) {

            throw new Error(
                "Samuel observer registry requires an array of observers."
            );

        }

        for (const observer of observers) {

            this.register(observer);

        }

    }

    // =====================================
    // Register Observer
    // =====================================

    register(observer) {

        if (
            !(observer instanceof SamuelExecutionObserver) &&
            (
                !observer ||
                typeof observer.observe !== "function"
            )
        ) {

            throw new Error(
                "Samuel observer must implement observe()."
            );

        }

        if (!this.observers.includes(observer)) {

            this.observers.push(observer);

        }

        return observer;

    }

    // =====================================
    // Remove Observer
    // =====================================

    unregister(observer) {

        const index =
            this.observers.indexOf(observer);

        if (index !== -1) {

            this.observers.splice(index, 1);

        }

        return observer;

    }

    // =====================================
    // Observe Event
    // =====================================

    async notify(event) {

        if (!event) {

            throw new Error(
                "Samuel observer registry requires an event."
            );

        }

        const results = [];

        for (
            let index = 0;
            index < this.observers.length;
            index++
        ) {

            const observer =
                this.observers[index];

            try {

                const result =
                    await observer.observe(event);

                results.push(
                    new SamuelObservationResult({

                        observerIndex:
                            index,

                        status:
                            OBSERVATION_STATUS.SUCCEEDED,

                        result

                    })
                );

            } catch (error) {

                results.push(
                    new SamuelObservationResult({

                        observerIndex:
                            index,

                        status:
                            OBSERVATION_STATUS.FAILED,

                        error

                    })
                );

            }

        }

        return results;

    }

    // =====================================
    // Observer Count
    // =====================================

    size() {

        return this.observers.length;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelObserverRegistry;