const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createProjectModel
} = require("../../src/models/projectModelFactory");

function createFakeDatabase() {
    const calls = [];

    return {
        calls,
        query: async (sql, params = []) => {
            calls.push({ method: "query", sql, params });

            if (sql.includes("INSERT INTO projects")) {
                return [{ id: 73 }];
            }

            if (sql.includes("COUNT(*)")) {
                return [{ total: 5 }];
            }

            if (sql.includes("WHERE id = ?")) {
                return [{ id: params[0], name: "PEMTS" }];
            }

            return [{ id: 2, name: "Project Two" }, { id: 1, name: "Project One" }];
        },
        execute: async (sql, params = []) => {
            calls.push({ method: "execute", sql, params });
            return { changes: 1, lastInsertId: null };
        }
    };
}

test("project model rejects an incomplete database port", () => {
    assert.throws(
        () => createProjectModel({}),
        /compatible database port/
    );
});

test("getAllProjects returns database rows", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);

    const projects = await model.getAllProjects();

    assert.equal(projects.length, 2);
    assert.match(db.calls[0].sql, /ORDER BY id DESC/);
});

test("getProjectById returns the matching project", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);

    const project = await model.getProjectById(12);

    assert.equal(project.id, 12);
    assert.deepEqual(db.calls[0].params, [12]);
});

test("getProjectById returns undefined when no row exists", async () => {
    const db = createFakeDatabase();
    db.query = async () => [];

    const model = createProjectModel(db);

    assert.equal(await model.getProjectById(999), undefined);
});

test("createProject uses RETURNING and preserves its public result shape", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);

    const input = {
        name: "PEMTS Atlas",
        category: "Platform",
        status: "active",
        description: "PEMTS platform"
    };

    const result = await model.createProject(input);

    assert.deepEqual(result, { id: 73, ...input });
    assert.match(db.calls[0].sql, /RETURNING id/);
    assert.deepEqual(db.calls[0].params, [
        input.name,
        input.category,
        input.status,
        input.description
    ]);
});

test("createProject rejects when the database returns no generated ID", async () => {
    const db = createFakeDatabase();
    db.query = async () => [];

    const model = createProjectModel(db);

    await assert.rejects(
        model.createProject({ name: "Incomplete" }),
        /did not return a generated ID/
    );
});

test("updateProject returns the updated project", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);
    const input = {
        name: "Updated",
        category: "Platform",
        status: "active",
        description: "Updated description"
    };

    const result = await model.updateProject(9, input);

    assert.deepEqual(result, { id: 9, ...input });
    assert.equal(db.calls[0].method, "execute");
});

test("updateProject returns null when no row is updated", async () => {
    const db = createFakeDatabase();
    db.execute = async () => ({ changes: 0, lastInsertId: null });

    const model = createProjectModel(db);

    assert.equal(
        await model.updateProject(999, { name: "Missing" }),
        null
    );
});

test("deleteProject returns whether a row was deleted", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);

    assert.equal(await model.deleteProject(1), true);
});

test("deleteProject returns false when no row was deleted", async () => {
    const db = createFakeDatabase();
    db.execute = async () => ({ changes: 0, lastInsertId: null });

    const model = createProjectModel(db);

    assert.equal(await model.deleteProject(999), false);
});

test("countProjects returns the total count", async () => {
    const db = createFakeDatabase();
    const model = createProjectModel(db);

    assert.equal(await model.countProjects(), 5);
});
