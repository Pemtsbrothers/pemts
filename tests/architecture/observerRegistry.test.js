const assert = require("node:assert/strict");
const { test } = require("node:test");

const SamuelObserverRegistry =
    require("../../src/samuel/observation/observerRegistry");

test(
    "observer registry isolates failures and preserves diagnostic information",
    async () => {
        const receivedEvents = [];

        const observerError =
            new Error("Telemetry sink unavailable.");

        const failingObserver = {
            async observe() {
                throw observerError;
            }
        };

        const successfulObserver = {
            async observe(event) {
                receivedEvents.push(event);

                return {
                    observed: true
                };
            }
        };

        const registry =
            new SamuelObserverRegistry([
                failingObserver,
                successfulObserver
            ]);

        const event = {
            type: "execution.completed",
            execution: {
                executionId: "exec-test"
            }
        };

        const results =
            await registry.notify(event);

        assert.equal(
            receivedEvents.length,
            1,
            "The successful observer should still execute."
        );

        assert.equal(
            receivedEvents[0],
            event,
            "The successful observer should receive the original event."
        );

        assert.equal(
            results.length,
            2,
            "The registry should return one result per observer."
        );

        assert.equal(
            results[0].observerIndex,
            0
        );

        assert.equal(
            results[0].status,
            "failed"
        );

        assert.deepEqual(
            results[0].error,
            {
                name: "Error",
                message: "Telemetry sink unavailable."
            },
            "The failed result should preserve the error name and message."
        );

        assert.equal(
            results[1].observerIndex,
            1
        );

        assert.equal(
            results[1].status,
            "succeeded"
        );

        assert.deepEqual(
            results[1].result,
            {
                observed: true
            }
        );
    }
);
