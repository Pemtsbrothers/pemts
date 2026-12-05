const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createServiceService
} = require("../../src/services/serviceServiceFactory");

function createModel() {
    const calls = [];

    return {
        calls,

        async getAllServices() {
            calls.push("getAllServices");
            return [];
        },

        async getServiceById(id) {
            calls.push({ method: "getServiceById", id });
            return undefined;
        },

        async createService(name, description) {
            calls.push({ method: "createService", name, description });
            return { id: 1, name, description };
        }
    };
}

test("rejects a missing service model", () => {
    assert.throws(
        () => createServiceService(),
        /Service model is required/
    );
});

test("retrieves all services", async () => {
    const service = createServiceService(createModel());

    assert.deepEqual(await service.getServices(), []);
});

test("throws when a service does not exist", async () => {
    const service = createServiceService(createModel());

    await assert.rejects(
        service.getService(10),
        /Service not found/
    );
});

test("retrieves an existing service", async () => {
    const model = createModel();
    model.getServiceById = async id => ({ id, name: "AI Consulting" });

    const service = createServiceService(model);

    assert.deepEqual(await service.getService(5), {
        id: 5,
        name: "AI Consulting"
    });
});

test("creates a service with trimmed fields", async () => {
    const model = createModel();
    const service = createServiceService(model);

    const result = await service.createService({
        name: " AI Consulting ",
        description: " Enterprise AI services "
    });

    assert.deepEqual(result, {
        id: 1,
        name: "AI Consulting",
        description: "Enterprise AI services"
    });
});

test("rejects an empty service name", async () => {
    const service = createServiceService(createModel());

    await assert.rejects(
        service.createService({
            name: " ",
            description: "Valid description"
        }),
        /Service name is required/
    );
});

test("rejects an empty service description", async () => {
    const service = createServiceService(createModel());

    await assert.rejects(
        service.createService({
            name: "Valid name",
            description: " "
        }),
        /Service description is required/
    );
});
