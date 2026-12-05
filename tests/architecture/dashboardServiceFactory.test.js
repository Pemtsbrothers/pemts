const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createDashboardService
} = require("../../src/services/dashboardServiceFactory");

function createModels() {
    return {
        userModel: {
            countUsers: async () => 12
        },
        projectModel: {
            countProjects: async () => 5
        }
    };
}

test("rejects missing models", () => {
    assert.throws(
        () => createDashboardService(),
        {
            message:
                "User and project models are required for the dashboard service."
        }
    );
});

test("rejects a missing user model", () => {
    const { projectModel } = createModels();

    assert.throws(
        () => createDashboardService({ projectModel }),
        TypeError
    );
});

test("rejects a missing project model", () => {
    const { userModel } = createModels();

    assert.throws(
        () => createDashboardService({ userModel }),
        TypeError
    );
});

test("returns user and project totals", async () => {
    const service = createDashboardService(createModels());

    assert.deepEqual(await service.getDashboardStats(), {
        totalUsers: 12,
        totalProjects: 5
    });
});

test("requests both counts concurrently", async () => {
    let userCountRequested = false;
    let projectCountRequested = false;

    const service = createDashboardService({
        userModel: {
            countUsers: async () => {
                userCountRequested = true;
                return 8;
            }
        },
        projectModel: {
            countProjects: async () => {
                projectCountRequested = true;
                return 3;
            }
        }
    });

    const result = await service.getDashboardStats();

    assert.equal(userCountRequested, true);
    assert.equal(projectCountRequested, true);
    assert.deepEqual(result, {
        totalUsers: 8,
        totalProjects: 3
    });
});

test("propagates model count errors", async () => {
    const service = createDashboardService({
        userModel: {
            countUsers: async () => {
                throw new Error("User count failed.");
            }
        },
        projectModel: {
            countProjects: async () => 3
        }
    });

    await assert.rejects(
        service.getDashboardStats(),
        { message: "User count failed." }
    );
});
