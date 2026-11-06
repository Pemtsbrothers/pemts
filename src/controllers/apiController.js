const asyncHandler = require("../utils/asyncHandler");

const config = require("../config/config");

const projects = require("../data/projects");
const services = require("../data/services");
const company = require("../data/company");

// =====================================
// API Home
// =====================================

const getHome = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to the PEMTS Atlas API.",
        data: {
            name: "PEMTS Atlas API",
            version: config.version,
            stage: config.stage,
            documentation: "/api-docs"
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// API Health
// =====================================

const getHealth = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "API health retrieved successfully.",
        data: {
            status: "OK",
            project: "PEMTS",
            version: config.version,
            stage: config.stage,
            uptime: process.uptime()
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// API Version
// =====================================

const getVersion = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "API version retrieved successfully.",
        data: {
            name: "PEMTS",
            version: config.version,
            stage: config.stage,
            motto: "Build with Purpose. Scale with Wisdom. Serve with Kindness."
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Samuel AI Information
// =====================================

const getSamuel = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Samuel AI information retrieved successfully.",
        data: {
            name: "Samuel AI",
            status: "Coming Soon",
            description:
                "Personal AI assistant for learning, mentoring, development and productivity.",
            project: "PEMTS"
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// PEMTS Roadmap
// =====================================

const getRoadmap = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Roadmap retrieved successfully.",
        data: {
            current: config.stage,
            next: [
                "Responsive Website",
                "Samuel AI",
                "Developer Portal",
                "Authentication",
                "Cloud Services",
                "Africa Expansion"
            ]
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Public Services
// =====================================

const getServices = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Services retrieved successfully.",
        data: {
            company: "PEMTS",
            total: services.length,
            services
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Company Information
// =====================================

const getCompany = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Company information retrieved successfully.",
        data: { ...company, version: config.version },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Public Projects
// =====================================

const getProjects = asyncHandler(async (req, res) => {

    res.status(200).json({
        success: true,
        message: "Projects retrieved successfully.",
        data: {
            company: "PEMTS",
            total: projects.length,
            projects
        },
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = {
    getHome,
    getHealth,
    getVersion,
    getSamuel,
    getRoadmap,
    getServices,
    getCompany,
    getProjects
};