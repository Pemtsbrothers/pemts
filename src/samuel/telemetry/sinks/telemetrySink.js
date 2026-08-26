// =====================================
// Samuel Telemetry Sink Contract
// PEMTS Atlas
// =====================================

class SamuelTelemetrySink {

    // =====================================
    // Write Telemetry Record
    // =====================================

    async write(record) {

        if (!record) {

            throw new Error(
                "Samuel telemetry sink requires a record."
            );

        }

        throw new Error(
            "Samuel telemetry sink must implement write()."
        );

    }

    // =====================================
    // Read Telemetry Records
    // =====================================

    async read() {

        throw new Error(
            "Samuel telemetry sink must implement read()."
        );

    }

    // =====================================
    // Clear Telemetry Records
    // =====================================

    async clear() {

        throw new Error(
            "Samuel telemetry sink must implement clear()."
        );

    }

}

module.exports =
    SamuelTelemetrySink;