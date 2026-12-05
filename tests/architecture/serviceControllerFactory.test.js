const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createServiceController
} = require("../../src/controllers/serviceControllerFactory");

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

function createFixture(overrides = {}) {
    const calls = [];

    const serviceService = {
        getServices: async (...args) => {
            calls.push(["getServices", ...args]);
            return overrides.services ?? [];
        },
        getService: async (...args) => {
            calls.push(["getService", ...args]);
            return overrides.service ?? null;
        },
        createService: async (...args) => {
            calls.push(["createService", ...args]);
            return overrides.createdService ?? { id: 1, name: "Test" };
        }
    };

    const controller = createServiceController({
        serviceService,
        asyncHandler: handler => handler
    });

    return { controller, calls };
}

test("requires service service and async handler", () => {
    assert.throws(() => createServiceController(), /required/);
    assert.throws(
        () => createServiceController({ serviceService: {} }),
        /required/
    );
});

test("gets all services", async () => {
    const services = [{ id: 1, name: "Service A" }];
    const { controller, calls } = createFixture({ services });
    const res = createResponse();

    await controller.getAllServices({}, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, services);
    assert.equal(calls[0][0], "getServices");
});

test("gets one service using the route ID", async () => {
    const service = { id: 7, name: "Service B" };
    const { controller, calls } = createFixture({ service });
    const res = createResponse();

    await controller.getService({ params: { id: "7" } }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, service);
    assert.deepEqual(calls[0], ["getService", "7"]);
});

test("preserves the response when the service is not found", async () => {
    const { controller } = createFixture();
    const res = createResponse();

    await controller.getService({ params: { id: "99" } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data, null);
    assert.equal(res.body.message, "Service retrieved successfully.");
});

test("creates a service using the request body", async () => {
    const body = { name: "New service", description: "Description" };
    const createdService = { id: 2, ...body };
    const { controller, calls } = createFixture({ createdService });
    const res = createResponse();

    await controller.createService({ body }, res);

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, createdService);
    assert.deepEqual(calls[0], ["createService", body]);
});
