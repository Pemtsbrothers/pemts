const assert = require("node:assert/strict");
const {test} = require("node:test");

const SamuelObserverRegistry =
    require("../../src/samuel/observation/observerRegistry");

test(
    "observer registry isolates observer failures",
    async () => {

        const receivedEvents = [];

        const failingObserver = {

            async observe() {

                throw new Error(
                    "observer failed"
                );

            }

        };

        const successfulObserver = {

            async observe(event) {

                receivedEvents.push(
                    event
                );

                return {
                    observed:
                        true
                };

            }

        };

        const registry =
            new SamuelObserverRegistry([

                failingObserver,
                successfulObserver

            ]);

        const event = {
            type:
                "execution.completed",

            execution: {
                executionId:
                    "exec-test"
            }

        };

        const results =
            await registry.notify(
                event
            );

        assert.equal(
            receivedEvents.length,
            1
        );

        assert.equal(
            receivedEvents[0],
            event
        );

        assert.equal(
            results.length,
            2
        );

        assert.equal(
            results[0].status,
            "failed"
        );

        assert.equal(
            results[1].status,
            "succeeded"
        );

    }
);
