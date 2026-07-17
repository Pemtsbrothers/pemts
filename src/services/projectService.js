const projectModel = require("../models/projectModel");

// =====================================
// Allowed Project Statuses
// =====================================

const VALID_STATUSES = [
    "Planning",
    "In Progress",
    "Completed",
    "Archived"
];

// =====================================
// Validate Project Data
// =====================================

function validateProject(data, isUpdate = false) {

    const project = {};

    if (!isUpdate || data.name !== undefined) {

        if (!data.name || !data.name.trim()) {
            throw new Error("Project name is required.");
        }

        if (data.name.trim().length > 100) {
            throw new Error("Project name is too long.");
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

// =====================================
// Get All Projects
// =====================================

const getAllProjects = () => {
    return projectModel.getAllProjects();
};

// =====================================
// Get Project By ID
// =====================================

const getProjectById = (id) => {
    return projectModel.getProjectById(id);
};

// =====================================
// Create Project
// =====================================

const createProject = (projectData) => {

    const project = validateProject(projectData);

    return projectModel.createProject(project);

};

// =====================================
// Update Project
// =====================================

const updateProject = (id, projectData) => {

    const project = validateProject(projectData, true);

    return projectModel.updateProject(id, project);

};

// =====================================
// Delete Project
// =====================================

const deleteProject = (id) => {
    return projectModel.deleteProject(id);
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
