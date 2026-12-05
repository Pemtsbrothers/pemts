const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createProjectController
} = require("../../src/controllers/projectControllerFactory");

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

    const projectService = {
        getAllProjects: async (...args) => {
            calls.push(["getAllProjects", ...args]);
            return overrides.projects ?? [];
        },
        getProjectById: async (...args) => {
            calls.push(["getProjectById", ...args]);
            return overrides.project ?? null;
        },
        createProject: async (...args) => {
            calls.push(["createProject", ...args]);
            return overrides.createdProject ?? { id: 1, name: "Test" };
        },
        updateProject: async (...args) => {
            calls.push(["updateProject", ...args]);
            return overrides.updatedProject ?? null;
        },
        deleteProject: async (...args) => {
            calls.push(["deleteProject", ...args]);
            return overrides.deleted ?? false;
        }
    };

    const controller = createProjectController({
        projectService,
        asyncHandler: handler => handler
    });

    return { controller, calls };
}

test("requires project service and async handler", () => {
    assert.throws(() => createProjectController(), /required/);
    assert.throws(
        () => createProjectController({ projectService: {} }),
        /required/
    );
});

test("gets all projects", async () => {
    const projects = [{ id: 1, name: "Project A" }];
    const { controller, calls } = createFixture({ projects });
    const res = createResponse();

    await controller.getAllProjects({}, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.data, projects);
    assert.equal(calls[0][0], "getAllProjects");
});

test("rejects an invalid project ID", async () => {
    const { controller, calls } = createFixture();
    const res = createResponse();

    await controller.getProjectById(
        { params: { id: "invalid" } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "Invalid project ID.");
    assert.equal(calls.length, 0);
});

test("returns a project by ID", async () => {
    const project = { id: 4, name: "Project B" };
    const { controller, calls } = createFixture({ project });
    const res = createResponse();

    await controller.getProjectById(
        { params: { id: "4" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, project);
    assert.deepEqual(calls[0], ["getProjectById", "4"]);
});

test("returns 404 when a project does not exist", async () => {
    const { controller } = createFixture();
    const res = createResponse();

    await controller.getProjectById(
        { params: { id: "4" } },
        res
    );

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "Project not found.");
});

test("creates a project", async () => {
    const body = { name: "New project" };
    const createdProject = { id: 2, ...body };
    const { controller, calls } = createFixture({ createdProject });
    const res = createResponse();

    await controller.createProject({ body }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body.data, createdProject);
    assert.deepEqual(calls[0], ["createProject", body]);
});

test("rejects an invalid ID when updating", async () => {
    const { controller, calls } = createFixture();
    const res = createResponse();

    await controller.updateProject(
        { params: { id: "0" }, body: {} },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(calls.length, 0);
});

test("updates a project", async () => {
    const body = { name: "Updated project" };
    const updatedProject = { id: 3, ...body };
    const { controller, calls } = createFixture({ updatedProject });
    const res = createResponse();

    await controller.updateProject(
        { params: { id: "3" }, body },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, updatedProject);
    assert.deepEqual(calls[0], ["updateProject", "3", body]);
});

test("returns 404 when updating a missing project", async () => {
    const { controller } = createFixture();
    const res = createResponse();

    await controller.updateProject(
        { params: { id: "3" }, body: {} },
        res
    );

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "Project not found.");
});

test("rejects an invalid ID when deleting", async () => {
    const { controller, calls } = createFixture();
    const res = createResponse();

    await controller.deleteProject(
        { params: { id: "-1" } },
        res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(calls.length, 0);
});

test("deletes a project", async () => {
    const { controller, calls } = createFixture({ deleted: true });
    const res = createResponse();

    await controller.deleteProject(
        { params: { id: "5" } },
        res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data, null);
    assert.deepEqual(calls[0], ["deleteProject", "5"]);
});

test("returns 404 when deleting a missing project", async () => {
    const { controller } = createFixture();
    const res = createResponse();

    await controller.deleteProject(
        { params: { id: "5" } },
        res
    );

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "Project not found.");
});
