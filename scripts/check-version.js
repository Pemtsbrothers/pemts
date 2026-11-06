const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function read(file) {
    return fs.readFileSync(path.join(root, file), "utf8");
}

function check(condition, message) {
    if (condition) {
        console.log(`PASS: ${message}`);
    } else {
        console.error(`FAIL: ${message}`);
        process.exitCode = 1;
    }
}

const pkg = JSON.parse(read("package.json"));
const lock = JSON.parse(read("package-lock.json"));
const config = require("../src/config/config");
const swagger = read("src/docs/swagger.js");
const version = pkg.version;

check(/^\d+\.\d+\.\d+$/.test(version), "Valid package version");

check(
    lock.version === version && lock.packages?.[""]?.version === version,
    "Lockfile matches package.json"
);

check(read("README.md").includes(`**Version:** ${version}`), "README version");
check(read("VERSION.md").includes(`Atlas v${version}`), "VERSION.md version");
check(read("CHANGELOG.md").includes(`# [${version}]`), "Changelog release entry");
check(read("RELEASE_NOTES.md").includes(`Atlas v${version}`), "Release notes version");
check(read("ROADMAP.md").includes(`v${version}`), "Roadmap release reference");
check(config.version === version, "Runtime config version");
check(/version:\s*config\.version/.test(swagger), "Swagger uses canonical version");

const homepage = read("public/index.html");

check(homepage.includes("__PEMTS_ATLAS_VERSION__"), "Homepage version placeholder");
check(
    !/(?:Version\s+|\bv)0\.\d+\.\d+/.test(homepage),
    "No hardcoded legacy homepage version"
);

const app = read("src/app.js");

check(
    app.includes("{ index: false }") && app.includes("config.version"),
    "Dynamic homepage configuration"
);

check(
    !/version\s*:/.test(read("src/data/company.js")),
    "No duplicate company platform version"
);

check(
    read("src/controllers/apiController.js").includes("version: config.version"),
    "Company API uses canonical version"
);

check(
    read("RELEASE_CHECKLIST.md").includes("Release version"),
    "Reusable release checklist"
);

if (!process.exitCode) {
    console.log(`\nVersion consistency passed: Atlas v${version}`);
}
