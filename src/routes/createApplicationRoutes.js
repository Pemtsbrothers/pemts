const { createAuthRoutes } = require("./authRoutesFactory");
const { createProjectRoutes } = require("./projectRoutesFactory");
const { createServiceRoutes } = require("./serviceRoutesFactory");
const { createUserRoutes } = require("./userRoutesFactory");
const { createDashboardRoutes } = require("./dashboardRoutesFactory");
const { createRoutes } = require("./createRoutes");

function createApplicationRoutes({
    controllers,
    middleware,
    config,
    createRouter = () => require("express").Router()
} = {}) {
    if (!controllers || typeof controllers !== "object") {
        throw new TypeError("Application controllers are required.");
    }

    if (!middleware || typeof middleware !== "object") {
        throw new TypeError("Application route middleware is required.");
    }

    if (!config || typeof config !== "object") {
        throw new TypeError("Application config is required.");
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("A router factory is required.");
    }

    const {
        authController,
        projectController,
        serviceController,
        userController,
        dashboardController
    } = controllers;

    const {
        authenticate,
        adminOnly,
        validate,
        validateProject,
        validateService,
        validateUserUpdate,
        validateUserProfileUpdate
    } = middleware;

    const authRoutes = createAuthRoutes({
        authController,
        createRouter
    });

    const projectRoutes = createProjectRoutes({
        projectController,
        authenticate,
        adminOnly,
        validateProject,
        validate,
        createRouter
    });

    const serviceRoutes = createServiceRoutes({
        serviceController,
        authenticate,
        adminOnly,
        validate,
        validateService,
        createRouter
    });

    const userRoutes = createUserRoutes({
        userController,
        authenticate,
        adminOnly,
        validateUserUpdate,
        validateUserProfileUpdate,
        createRouter
    });

    const dashboardRoutes = createDashboardRoutes({
        dashboardController,
        authenticate,
        createRouter
    });

    return createRoutes({
        authRoutes,
        userRoutes,
        projectRoutes,
        serviceRoutes,
        dashboardRoutes,
        config,
        createRouter
    });
}

module.exports = { createApplicationRoutes };
