const VALID_STATUSES = [
    "Planning",
    "In Progress",
    "Completed",
    "Archived"
];

function createProjectService(projectModel) {
    if (!projectModel) {
        throw new TypeError("Project model is required.");
    }

    function validateProject(data, isUpdate = false) {
        const project = {};

        if (!isUpdate || data.name !== undefined) {
            if (!data.name || !data.name.trim()) {
                throw new Error("Project name is required.");
            }

            if (data.name.trim().length > 100) {
                throw new Error("Project name cannot exceed 100 characters.");
            }

            project.name = data.name.trim();
        }

        if (!isUpdate || data.category !== undefined) {
            project.category = (data.category || "").trim();
        }

        if (!isUpdate || data.description !== undefined) {
            project.description = (data.description || "").trim();
        }

        if (!isUpdate || data.status !== undefined) {
            const status = data.status || "Planning";

            if (!VALID_STATUSES.includes(status)) {
                throw new Error(
                    `Status must be one of: ${VALID_STATUSES.join(", ")}`
                );
            }

            project.status = status;
        }

        return project;
    }

    async function getAllProjects() {
        return projectModel.getAllProjects();
    }

    async function getProjectById(id) {
        return projectModel.getProjectById(id);
    }

    async function createProject(projectData) {
        const project = validateProject(projectData);
        return projectModel.createProject(project);
    }

    async function updateProject(id, projectData) {
        const project = validateProject(projectData, true);
        return projectModel.updateProject(id, project);
    }

    async function deleteProject(id) {
        return projectModel.deleteProject(id);
    }

    return {
        getAllProjects,
        getProjectById,
        createProject,
        updateProject,
        deleteProject
    };
}

module.exports = { createProjectService };
