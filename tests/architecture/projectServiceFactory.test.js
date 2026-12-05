const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createProjectService
} = require("../../src/services/projectServiceFactory");

function createProjectModel() {
    const calls = [];

    return {
        calls,
        async getAllProjects() {
            calls.push("getAllProjects");
            return [];
        },
        async getProjectById(id) {
            calls.push({ method: "getProjectById", id });
            return undefined;
        },
        async createProject(project) {
            calls.push({ method: "createProject", project });
            return { id: 1, ...project };
        },
        async updateProject(id, project) {
            calls.push({ method: "updateProject", id, project });
            return { id, ...project };
        },
        async deleteProject(id) {
            calls.push({ method: "deleteProject", id });
            return true;
        }
    };
}

test("rejects a missing project model", () => {
    assert.throws(
        () => createProjectService(),
        /Project model is required/
    );
});

test("delegates project retrieval to the injected model", async () => {
    const model = createProjectModel();
    const service = createProjectService(model);

    assert.deepEqual(await service.getAllProjects(), []);
    assert.equal(await service.getProjectById(7), undefined);
    assert.equal(model.calls.length, 2);
});

test("validates and creates a project", async () => {
    const model = createProjectModel();
    const service = createProjectService(model);

    const result = await service.createProject({
        name: "  Samuel AI  ",
        category: "  Artificial Intelligence ",
        description: "  PEMTS platform  "
    });

    assert.deepEqual(result, {
        id: 1,
        name: "Samuel AI",
        category: "Artificial Intelligence",
        description: "PEMTS platform",
        status: "Planning"
    });
});

test("rejects missing project names", async () => {
    const service = createProjectService(createProjectModel());

    await assert.rejects(
        service.createProject({ name: " " }),
        /Project name is required/
    );
});

test("rejects project names longer than 100 characters", async () => {
    const service = createProjectService(createProjectModel());

    await assert.rejects(
        service.createProject({ name: "A".repeat(101) }),
        /cannot exceed 100 characters/
    );
});

test("rejects unsupported project statuses", async () => {
    const service = createProjectService(createProjectModel());

    await assert.rejects(
        service.createProject({
            name: "Samuel AI",
            status: "Unknown"
        }),
        /Status must be one of/
    );
});

test("updates only supplied project fields", async () => {
    const model = createProjectModel();
    const service = createProjectService(model);

    await service.updateProject(4, {
        name: "Updated project"
    });

    assert.deepEqual(model.calls[0], {
        method: "updateProject",
        id: 4,
        project: { name: "Updated project" }
    });
});

test("delegates project deletion to the injected model", async () => {
    const model = createProjectModel();
    const service = createProjectService(model);

    assert.equal(await service.deleteProject(4), true);
    assert.deepEqual(model.calls[0], {
        method: "deleteProject",
        id: 4
    });
});
