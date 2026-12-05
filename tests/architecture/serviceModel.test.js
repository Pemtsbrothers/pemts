const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createServiceModel
} = require("../../src/models/serviceModelFactory");

function createFakeDatabase() {
    const calls = [];

    return {
        calls,
        query: async (sql, params = []) => {
            calls.push({ method: "query", sql, params });

            if (sql.includes("INSERT INTO services")) {
                return [{ id: 88 }];
            }

            if (sql.includes("COUNT(*)")) {
                return [{ total: 2 }];
            }

            if (sql.includes("WHERE id = ?")) {
                return [{ id: params[0], name: "Facilities" }];
            }

            return [
                { id: 2, name: "Facilities" },
                { id: 1, name: "Software" }
            ];
        },
        execute: async () => ({
            changes: 1,
            lastInsertId: null
        })
    };
}

test("service model rejects an incomplete database port", () => {
    assert.throws(
        () => createServiceModel({}),
        /compatible database port/
    );
});

test("getAllServices returns service rows in database order", async () => {
    const db = createFakeDatabase();
    const model = createServiceModel(db);

    const rows = await model.getAllServices();

    assert.equal(rows.length, 2);
    assert.match(db.calls[0].sql, /ORDER BY id DESC/);
});

test("getServiceById returns the requested service", async () => {
    const db = createFakeDatabase();
    const model = createServiceModel(db);

    const service = await model.getServiceById(7);

    assert.equal(service.id, 7);
    assert.deepEqual(db.calls[0].params, [7]);
});

test("getServiceById returns undefined when no service exists", async () => {
    const db = createFakeDatabase();
    db.query = async () => [];

    const model = createServiceModel(db);

    assert.equal(await model.getServiceById(999), undefined);
});

test("createService returns the generated ID and original fields", async () => {
    const db = createFakeDatabase();
    const model = createServiceModel(db);

    const result = await model.createService(
        "Software",
        "Custom software development"
    );

    assert.deepEqual(result, {
        id: 88,
        name: "Software",
        description: "Custom software development"
    });

    assert.match(db.calls[0].sql, /RETURNING id/);
    assert.deepEqual(db.calls[0].params, [
        "Software",
        "Custom software development"
    ]);
});

test("createService rejects when no generated ID is returned", async () => {
    const db = createFakeDatabase();
    db.query = async () => [];

    const model = createServiceModel(db);

    await assert.rejects(
        model.createService("Software", "Description"),
        /did not return a generated ID/
    );
});

test("countServices returns the total service count", async () => {
    const db = createFakeDatabase();
    const model = createServiceModel(db);

    assert.equal(await model.countServices(), 2);
});
