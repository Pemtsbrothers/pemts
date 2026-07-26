const serviceService = require("../services/serviceService");

const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Get All Services
// =====================================

const getAllServices = asyncHandler(async (req, res) => {

    const services = await serviceService.getServices();

    res.json({
        success: true,
        data: services
    });

});

// =====================================
// Get One Service
// =====================================

const getService = asyncHandler(async (req, res) => {

    const service = await serviceService.getService(
        req.params.id
    );

    res.json({
        success: true,
        data: service
    });

});

// =====================================
// Create Service
// =====================================

const createService = asyncHandler(async (req, res) => {

    const service = await serviceService.createService(
        req.body
    );

    res.status(201).json({
        success: true,
        message: "Service created successfully.",
        data: service
    });

});

module.exports = {

    getAllServices,

    getService,

    createService

};