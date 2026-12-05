function createRoutes({
    authRoutes,
    userRoutes,
    projectRoutes,
    serviceRoutes,
    dashboardRoutes,
    config,
    createRouter = () => require("express").Router()
} = {}) {
    if (!config || typeof config !== "object") {
        throw new TypeError("A config object is required.");
    }

    const routeDependencies = {
        authRoutes,
        userRoutes,
        projectRoutes,
        serviceRoutes,
        dashboardRoutes
    };

    for (const [name, routes] of Object.entries(routeDependencies)) {
        if (
            !routes ||
            (typeof routes !== "function" && typeof routes !== "object")
        ) {
            throw new TypeError(`${name} must be a compatible router.`);
        }
    }

    if (typeof createRouter !== "function") {
        throw new TypeError("createRouter must be a function.");
    }

    const router = createRouter();

    if (
        !router ||
        typeof router.use !== "function" ||
        typeof router.get !== "function"
    ) {
        throw new TypeError(
            "createRouter must return a compatible router."
        );
    }

    router.use("/auth", authRoutes);
    router.use("/users", userRoutes);
    router.use("/projects", projectRoutes);
    router.use("/services", serviceRoutes);
    router.use("/dashboard", dashboardRoutes);

    router.get("/", (req, res) => {
        res.status(200).json({
            success: true,
            message: "PEMTS Platform API",
            data: {
                version: config.version,
                status: "Running"
            },
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    });

    return router;
}

module.exports = { createRoutes };
