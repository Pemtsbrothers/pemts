// =====================================
// Samuel In-Memory Telemetry Sink
// PEMTS Atlas
// =====================================

const SamuelTelemetrySink =
    require("./telemetrySink");

// =====================================
// In-Memory Telemetry Sink
// =====================================

class SamuelInMemoryTelemetrySink
    extends SamuelTelemetrySink {

    constructor() {

        super();

        this.records = [];

    }

    // =====================================
    // Write Telemetry Record
    // =====================================

    async write(record) {

        if (!record) {

            throw new Error(
                "Samuel telemetry sink requires a record."
            );

        }

        this.records.push(record);

        return record;

    }

    // =====================================
    // Read Telemetry Records
    // =====================================

    async read() {

        return [
            ...this.records
        ];

    }

    // =====================================
    // Clear Telemetry Records
    // =====================================

    async clear() {

        this.records.length = 0;

        return true;

    }

    // =====================================
    // Record Count
    // =====================================

    size() {

        return this.records.length;

    }

}

// =====================================
// Public Interface
// =====================================

module.exports =
    SamuelInMemoryTelemetrySink;