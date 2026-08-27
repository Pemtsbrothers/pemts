// =====================================
// Samuel In-Memory Telemetry Query
// PEMTS Atlas
// =====================================

const SamuelTelemetryQuery =
    require("./telemetryQuery");

// =====================================
// In-Memory Telemetry Query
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

        this.validateFilters(
            filters
        );

        const records =
            await this.sink.read();

        const filteredRecords =
            records.filter(
                record =>
                    this.matchesFilters(
                        record,
                        filters
                    )
            );

        const offset =
            filters.offset === undefined
                ? 0
                : filters.offset;

        const limit =
            filters.limit === undefined
                ? null
                : filters.limit;

        const paginatedRecords =
            filteredRecords.slice(
                offset,
                limit === null
                    ? undefined
                    : offset + limit
            );

        return [
            ...paginatedRecords
        ];

    }

    // =====================================
    // Find By Request
    // =====================================

    async findByRequestId(requestId) {

        this.validateIdentifier(
            requestId,
            "requestId"
        );

        return this.read({

            requestId

        });

    }

    // =====================================
    // Find By Trace
    // =====================================

    async findByTraceId(traceId) {

        this.validateIdentifier(
            traceId,
            "traceId"
        );

        return this.read({

            traceId

        });

    }

    // =====================================
    // Find By Execution
    // =====================================

    async findByExecutionId(executionId) {

        this.validateIdentifier(
            executionId,
            "executionId"
        );

        return this.read({

            executionId

        });

    }

    // =====================================
    // Validate Filters
    // =====================================

    validateFilters(filters) {

        if (
            !filters ||
            typeof filters !== "object" ||
            Array.isArray(filters)
        ) {

            throw new Error(
                "Samuel telemetry query filters must be an object."
            );

        }

        if (
            filters.limit !== undefined
        ) {

            this.validateNonNegativeInteger(
                filters.limit,
                "limit"
            );

        }

        if (
            filters.offset !== undefined
        ) {

            this.validateNonNegativeInteger(
                filters.offset,
                "offset"
            );

        }

    }

    // =====================================
    // Validate Identifier
    // =====================================

    validateIdentifier(
        value,
        field
    ) {

        if (
            typeof value !== "string" ||
            value.trim() === ""
        ) {

            throw new Error(
                `Samuel telemetry query requires a ${field}.`
            );

        }

    }

    // =====================================
    // Validate Non-Negative Integer
    // =====================================

    validateNonNegativeInteger(
        value,
        field
    ) {

        if (
            !Number.isInteger(value) ||
            value < 0
        ) {

            throw new Error(
                `Samuel telemetry query ${field} must be a non-negative integer.`
            );

        }

    }

    // =====================================
    // Match Filters
    // =====================================

    matchesFilters(
        record,
        filters
    ) {

        for (
            const [key, value]
            of Object.entries(filters)
        ) {

            if (
                key === "limit" ||
                key === "offset"
            ) {

                continue;

            }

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