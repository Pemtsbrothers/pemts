const serviceService = require("../services/serviceService");

// =====================================
// Get All Services
// =====================================

async function getAllServices(req, res) {

    try {

        const services = await serviceService.getServices();

        res.json({
            success: true,
            data: services
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Get One Service
// =====================================

async function getService(req, res) {

    try {

        const service = await serviceService.getService(
            req.params.id
        );

        res.json({
            success: true,
            data: service
        });

    } catch (error) {

        res.status(404).json({
            success: false,
            message: error.message
        });

    }

}

// =====================================
// Create Service
// =====================================

async function createService(req, res) {

    try {

        const service = await serviceService.createService(
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Service created successfully.",
            data: service
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

}

module.exports = {

    getAllServices,

    getService,

    createService

};