function createServiceService(serviceModel) {
    if (!serviceModel) {
        throw new TypeError("Service model is required.");
    }

    async function getServices() {
        return serviceModel.getAllServices();
    }

    async function getService(id) {
        const service = await serviceModel.getServiceById(id);

        if (!service) {
            throw new Error("Service not found.");
        }

        return service;
    }

    async function createService(data) {
        const { name, description } = data;

        if (!name || !name.trim()) {
            throw new Error("Service name is required.");
        }

        if (!description || !description.trim()) {
            throw new Error("Service description is required.");
        }

        return serviceModel.createService(
            name.trim(),
            description.trim()
        );
    }

    return {
        getServices,
        getService,
        createService
    };
}

module.exports = { createServiceService };
