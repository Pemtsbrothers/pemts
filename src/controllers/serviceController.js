const serviceService = require("../services/serviceService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Get All Services
// =====================================

const getAllServices = asyncHandler(async (req, res) => {

    const services = await serviceService.getServices();

    res.status(200).json({
        success: true,
        message: "Services retrieved successfully.",
        data: services,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Get One Service
// =====================================

const getService = asyncHandler(async (req, res) => {

    const service = await serviceService.getService(
        req.params.id
    );

    res.status(200).json({
        success: true,
        message: "Service retrieved successfully.",
        data: service,
        meta: {
            timestamp: new Date().toISOString()
        }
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
        data: service,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = {
    getAllServices,
    getService,
    createService
};