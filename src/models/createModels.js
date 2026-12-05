const { assertDatabasePort } = require("../database/databasePort");

const { createUserModel } = require("./userModelFactory");
const { createProjectModel } = require("./projectModelFactory");
const { createServiceModel } = require("./serviceModelFactory");

function createModels(database) {
    assertDatabasePort(database);

    return {
        userModel: createUserModel(database),
        projectModel: createProjectModel(database),
        serviceModel: createServiceModel(database)
    };
}

module.exports = { createModels };
