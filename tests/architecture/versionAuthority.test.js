const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const pkg = require(path.join(root, "package.json"));
const config = require(path.join(root, "src/config/config"));


function source(file) {
    return fs.readFileSync(path.join(root, file), "utf8");
}

test("runtime config uses package.json version", () => {
    assert.equal(config.version, pkg.version);
});

test("Swagger uses canonical platform version", () => {
    assert.match(source("src/docs/swagger.js"), /version:\s*config\.version/);
});

test("company metadata does not duplicate platform version", () => {
    assert.doesNotMatch(source("src/data/company.js"), /version\s*:/);
});

test("company API uses canonical platform version", () => {
    assert.match(
        source("src/controllers/apiController.js"),
        /version:\s*config\.version/
    );
});

test("homepage contains runtime version placeholder", () => {
    assert.match(source("public/index.html"), /__PEMTS_ATLAS_VERSION__/);
});

test("static middleware does not bypass dynamic homepage", () => {
    const appSource = source("src/createApp.js");

    assert.match(appSource, /\{\s*index:\s*false\s*\}/);
    assert.match(appSource, /app\.get\(["']\/["']/);
    assert.match(appSource, /config\.version/);
});
