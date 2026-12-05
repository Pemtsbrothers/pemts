const test = require("node:test");
const assert = require("node:assert/strict");

const { createApp } = require("../../src/createApp");

function setup(overrides = {}) {
    const calls = [];
    const handlers = {};

    const app = {
        use(...args) {
            calls.push({ method: "use", args });
        },
        get(...args) {
            calls.push({ method: "get", args });
            handlers[args[0]] = args[1];
        }
    };

    function middleware(name) {
        return function middlewareFactory() {
            return { name };
        };
    }

    const express = function express() {
        return app;
    };

    express.json = () => ({ name: "json" });
    express.urlencoded = options => ({
        name: "urlencoded",
        options
    });
    express.static = (...args) => ({
        name: "static",
        args
    });

    const errorHandler = function errorHandler() {};
    const apiRoutes = { name: "legacy-api" };
    const v1Routes = { name: "v1-api" };
    const swaggerServe = function swaggerServe() {};
    const swaggerSetup = spec => ({
        name: "swagger-setup",
        spec
    });

    const config = { version: "0.7.0" };
    const homepage = "<h1>PEMTS __PEMTS_ATLAS_VERSION__</h1>";

    const dependencies = {
        express,
        helmet: middleware("helmet"),
        cors: middleware("cors"),
        rateLimit: options => ({
            name: "rate-limit",
            options
        }),
        swaggerUi: {
            serve: swaggerServe,
            setup: swaggerSetup
        },
        swaggerSpec: { title: "PEMTS API" },
        apiRoutes,
        v1Routes,
        errorHandler,
        config,
        fs: {
            readFile: async () => homepage
        },
        publicDirectory: "/test/public",
        homepagePath: "/test/public/index.html",
        ...overrides
    };

    return {
        app,
        calls,
        handlers,
        dependencies,
        errorHandler,
        apiRoutes,
        v1Routes,
        config
    };
}

test("creates an Express application using injected dependencies", () => {
    const { app, dependencies } = setup();

    assert.equal(createApp(dependencies), app);
});

test("preserves security and parser middleware order", () => {
    const { calls, dependencies } = setup();

    createApp(dependencies);

    assert.deepEqual(
        calls.slice(0, 5).map(call => call.args[0]?.name),
        [
            "helmet",
            "cors",
            "rate-limit",
            "json",
            "urlencoded"
        ]
    );
});

test("mounts static files, Swagger, legacy API and v1 API", () => {
    const {
        calls,
        dependencies,
        apiRoutes,
        v1Routes
    } = setup();

    createApp(dependencies);

    assert.equal(calls[5].args[0].name, "static");
    assert.equal(calls[6].args[0], "/api-docs");
    assert.equal(calls[7].args[0], "/api");
    assert.equal(calls[7].args[1], apiRoutes);
    assert.equal(calls[8].args[0], "/api/v1");
    assert.equal(calls[8].args[1], v1Routes);
});

test("registers homepage before 404 and error handlers", () => {
    const { calls, handlers, dependencies, errorHandler } = setup();

    createApp(dependencies);

    const homepageIndex = calls.findIndex(
        call => call.method === "get" && call.args[0] === "/"
    );

    assert.ok(homepageIndex >= 0);
    assert.equal(calls.at(-2).method, "use");
    assert.equal(calls.at(-1).args[0], errorHandler);
    assert.equal(typeof handlers["/"], "function");
});

test("homepage replaces the runtime version placeholder", async () => {
    const { handlers, dependencies } = setup();

    createApp(dependencies);

    let response;

    await handlers["/"]({}, {
        type(value) {
            response = { type: value };
            return this;
        },
        send(value) {
            response.body = value;
            return this;
        }
    }, error => {
        throw error;
    });

    assert.equal(response.type, "html");
    assert.equal(response.body, "<h1>PEMTS 0.7.0</h1>");
});

test("homepage forwards file errors to the error handler", async () => {
    const failure = new Error("Homepage unavailable");
    let forwardedError;

    const { handlers, dependencies } = setup({
        fs: {
            readFile: async () => {
                throw failure;
            }
        }
    });

    createApp(dependencies);

    await handlers["/"]({}, {}, error => {
        forwardedError = error;
    });

    assert.equal(forwardedError, failure);
});
