// =====================================
// Samuel In-Memory Telemetry Query
// PEMTS Atlas
// =====================================

const SamuelTelemetryQuery =
    require("./telemetryQuery");

// =====================================
// Telemetry Query
// =====================================

class SamuelInMemoryTelemetryQuery
    extends SamuelTelemetryQuery {

    constructor(sink) {

        super();

        if (!sink) {

            throw new Error(
                "Samuel telemetry query requires a telemetry sink."
            );

        }

        if (
            typeof sink.read !== "function"
        ) {

            throw new Error(
                "Samuel telemetry query sink must implement read()."
            );

        }

        this.sink =
            sink;

    }

    // =====================================
    // Read Telemetry
    // =====================================

    async read(filters = {}) {

        if (
            !filters ||
            typeof filters !== "object" ||
            Array.isArray(filters)
        ) {

            throw new Error(
                "Samuel telemetry query filters must be an object."
            );

        }

        const records =
            await this.sink.read();

        return records.filter(
            record =>
                this.matchesFilters(
                    record,
                    filters
                )
        );

    }

    // =====================================
    // Find By Request
    // =====================================

    async findByRequestId(requestId) {

        if (!requestId) {

            throw new Error(
                "Samuel telemetry query requires a requestId."
            );

        }

        return this.read({

            requestId

        });

    }

    // =====================================
    // Find By Trace
    // =====================================

    async findByTraceId(traceId) {

        if (!traceId) {

            throw new Error(
                "Samuel telemetry query requires a traceId."
            );

        }

        return this.read({

            traceId

        });

    }

    // =====================================
    // Find By Execution
    // =====================================

    async findByExecutionId(executionId) {

        if (!executionId) {

            throw new Error(
                "Samuel telemetry query requires an executionId."
            );

        }

        return this.read({

            executionId

        });

    }

    // =====================================
    // Match Filters
    // =====================================

    matchesFilters(record, filters) {

        for (
            const [key, value]
            of Object.entries(filters)
        ) {

            if (
                record[key] !== value
            ) {

                return false;

            }

        }

        return true;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryTelemetryQuery;