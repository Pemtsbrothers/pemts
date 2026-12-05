const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createDashboardController
} = require("../../src/controllers/dashboardControllerFactory");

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

test("requires dashboard service and async handler", () => {
    assert.throws(() => createDashboardController(), /required/);

    assert.throws(
        () => createDashboardController({
            dashboardService: {}
        }),
        /required/
    );
});

test("retrieves dashboard statistics", async () => {
    const stats = {
        totalUsers: 12,
        totalProjects: 5
    };

    const calls = [];

    const controller = createDashboardController({
        dashboardService: {
            getDashboardStats: async (...args) => {
                calls.push(args);
                return stats;
            }
        },
        asyncHandler: handler => handler
    });

    const res = createResponse();

    await controller.getDashboard({}, res);

    assert.equal(calls.length, 1);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(
        res.body.message,
        "Dashboard statistics retrieved successfully."
    );
    assert.deepEqual(res.body.data, stats);
    assert.equal(typeof res.body.meta.timestamp, "string");
});
