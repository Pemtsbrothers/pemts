const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "PEMTS Platform API",
            version: "0.6.0",
            description:
                "Official REST API for the PEMTS Platform"
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Development Server"
            }
        ]
    },

    apis: [
        "./src/routes/*.js",
        "./src/controllers/*.js"
    ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
