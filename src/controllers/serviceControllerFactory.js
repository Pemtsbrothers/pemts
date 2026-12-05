function createServiceController({ serviceService, asyncHandler } = {}) {
    if (!serviceService || !asyncHandler) {
        throw new TypeError(
            "Service service and async handler are required."
        );
    }

    function responseMeta() {
        return { timestamp: new Date().toISOString() };
    }

    const getAllServices = asyncHandler(async (req, res) => {
        const services = await serviceService.getServices();

        res.status(200).json({
            success: true,
            message: "Services retrieved successfully.",
            data: services,
            meta: responseMeta()
        });
    });

    const getService = asyncHandler(async (req, res) => {
        const service = await serviceService.getService(req.params.id);

        res.status(200).json({
            success: true,
            message: "Service retrieved successfully.",
            data: service,
            meta: responseMeta()
        });
    });

    const createService = asyncHandler(async (req, res) => {
        const service = await serviceService.createService(req.body);

        res.status(201).json({
            success: true,
            message: "Service created successfully.",
            data: service,
            meta: responseMeta()
        });
    });

    return {
        getAllServices,
        getService,
        createService
    };
}

module.exports = { createServiceController };
