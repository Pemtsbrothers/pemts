const config = require("./config/config");

async function startServer(options = {}) {
    const createDatabase =
        options.createDatabase ||
        require("./database/createDatabase").createDatabase;

    const initializeDatabase =
        options.initializeDatabase ||
        require("./config/initDatabase").initializeDatabase;

    const createApplication =
        options.createApplication ||
        require("./createApplication").createApplication;

    const applicationConfig = options.config || config;
    const logger = options.logger || console;

    let databaseHandle;

    try {
        databaseHandle = await createDatabase(
            options.databaseOptions || {}
        );

        if (
            !databaseHandle ||
            !databaseHandle.database ||
            typeof databaseHandle.close !== "function"
        ) {
            throw new TypeError(
                "createDatabase must return a database and close operation."
            );
        }

        await initializeDatabase(
            databaseHandle.database,
            logger
        );

        const composition = createApplication({
            database: databaseHandle.database,
            applicationConfig,
            ...(options.applicationOptions || {})
        });

        if (!composition || !composition.app ||
            typeof composition.app.listen !== "function") {
            throw new TypeError(
                "createApplication must return an app with listen()."
            );
        }

        const server = await new Promise((resolve, reject) => {
            let instance;
            let listeningCallbackFired = false;

            const onError = error => {
                reject(error);
            };

            const onListening = () => {
                if (!instance) {
                    listeningCallbackFired = true;
                    return;
                }

                instance.removeListener("error", onError);
                resolve(instance);
            };

            try {
                instance = composition.app.listen(
                    applicationConfig.port,
                    onListening
                );

                instance.once("error", onError);

                if (listeningCallbackFired) {
                    instance.removeListener("error", onError);
                    resolve(instance);
                }
            } catch (error) {
                reject(error);
            }
        });

        let closePromise;

        async function close() {
            if (closePromise) {
                return closePromise;
            }

            closePromise = (async () => {
                let closeError;

                try {
                    await new Promise((resolve, reject) => {
                        server.close(error => {
                            if (error) {
                                reject(error);
                            } else {
                                resolve();
                            }
                        });
                    });
                } catch (error) {
                    closeError = error;
                }

                try {
                    await databaseHandle.close();
                } catch (error) {
                    if (!closeError) {
                        closeError = error;
                    }
                }

                if (closeError) {
                    throw closeError;
                }
            })();

            return closePromise;
        }

        logger.info(
            `PEMTS Platform listening on port ${applicationConfig.port}`
        );

        return {
            app: composition.app,
            server,
            database: databaseHandle.database,
            models: composition.models,
            services: composition.services,
            controllers: composition.controllers,
            close
        };
    } catch (error) {
        if (databaseHandle &&
            typeof databaseHandle.close === "function") {
            try {
                await databaseHandle.close();
            } catch (closeError) {
                error.closeError = closeError;
            }
        }

        throw error;
    }
}

module.exports = { startServer };
