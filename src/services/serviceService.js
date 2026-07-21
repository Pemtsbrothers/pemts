const serviceModel = require("../models/serviceModel");

// ==============================
// Get All Services
// ==============================

async function getServices() {

    return await serviceModel.getAllServices();

}

// ==============================
// Get One Service
// ==============================

async function getService(id) {

    const service = await serviceModel.getServiceById(id);

    if (!service) {
        throw new Error("Service not found.");
    }

    return service;

}

// ==============================
// Create Service
// ==============================

async function createService(data) {

    const { name, description } = data;

    if (!name || !description) {
        throw new Error("Name and description are required.");
    }

    return await serviceModel.createService(
        name,
        description
    );

}

module.exports = {

    getServices,

    getService,

    createService

};