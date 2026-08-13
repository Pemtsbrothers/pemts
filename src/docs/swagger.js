const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "PEMTS Platform API",
            version: "0.7.0",
            description: "Official REST API for the PEMTS Platform"
        },

        servers: [
            {
                url: "http://localhost:3000/api/v1",
                description: "Development Server"
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        },

        security: [
            {
                bearerAuth: []
            }
        ]
    },

    apis: [
        "./src/swagger/*.yaml"
    ]
};

module.exports = swaggerJsdoc(options);
