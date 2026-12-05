const config = require("../config/config");

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const projectRoutes = require("./projectRoutes");
const serviceRoutes = require("./serviceRoutes");
const dashboardRoutes = require("./dashboardRoutes");

const { createRoutes } = require("./createRoutes");

module.exports = createRoutes({
    authRoutes,
    userRoutes,
    projectRoutes,
    serviceRoutes,
    dashboardRoutes,
    config
});
