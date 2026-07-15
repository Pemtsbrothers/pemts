const projects = require("../data/projects");
const services = require("../data/services");
const company = require("../data/company");

// Home
exports.home = (req, res) => {
    res.json({
        message: "Welcome to the PEMTS API",
        documentation: "/docs (Coming Soon)",
        version: "0.4.0",
        stage: "Atlas"
    });
};

// Health
exports.health = (req, res) => {
    res.json({
        status: "OK",
        project: "PEMTS",
        version: "0.4.0",
        stage: "Atlas",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
};

// Version
exports.version = (req, res) => {
    res.json({
        name: "PEMTS",
        version: "0.4.0",
        stage: "Atlas",
        motto: "Build with Purpose. Scale with Wisdom. Serve with Kindness."
    });
};

// Samuel AI
exports.samuel = (req, res) => {
    res.json({
        name: "Samuel AI",
        status: "Coming Soon",
        description: "Personal AI assistant for learning, mentoring, development and productivity.",
        project: "PEMTS"
    });
};

// Roadmap
exports.roadmap = (req, res) => {
    res.json({
        current: "Atlas",
        next: [
            "Responsive Website",
            "Samuel AI",
            "Developer Portal",
            "Authentication",
            "Cloud Services",
            "Africa Expansion"
        ]
    });
};

// Services
exports.services = (req, res) => {
    res.json({
        company: "PEMTS",
        total: services.length,
        services
    });
};

// Company
exports.company = (req, res) => {
    res.json(company);
};

// Projects
exports.projects = (req, res) => {
    res.json({
        company: "PEMTS",
        total: projects.length,
        projects
    });
};
