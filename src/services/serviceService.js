const serviceModel = require("../models/serviceModel");

// =====================================
// Get All Services
// =====================================

async function getServices() {

    return await serviceModel.getAllServices();

}

// =====================================
// Get Service By ID
// =====================================

async function getService(id) {

    const service = await serviceModel.getServiceById(id);

    if (!service) {
        throw new Error("Service not found.");
    }

    return service;

}

// =====================================
// Create Service
// =====================================

async function createService(data) {

    const {
        name,
        description
    } = data;

    if (!name || !name.trim()) {
        throw new Error("Service name is required.");
    }

    if (!description || !description.trim()) {
        throw new Error("Service description is required.");
    }

    return await serviceModel.createService(
        name.trim(),
        description.trim()
    );

}

module.exports = {
    getServices,
    getService,
    createService
};