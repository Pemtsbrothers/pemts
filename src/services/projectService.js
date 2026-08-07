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

// =====================================
// Get All Projects
// =====================================

async function getAllProjects() {

    return await projectModel.getAllProjects();

}

// =====================================
// Get Project By ID
// =====================================

async function getProjectById(id) {

    return await projectModel.getProjectById(id);

}

// =====================================
// Create Project
// =====================================

async function createProject(projectData) {

    const project = validateProject(projectData);

    return await projectModel.createProject(project);

}

// =====================================
// Update Project
// =====================================

async function updateProject(id, projectData) {

    const project = validateProject(
        projectData,
        true
    );

    return await projectModel.updateProject(
        id,
        project
    );

}

// =====================================
// Delete Project
// =====================================

async function deleteProject(id) {

    return await projectModel.deleteProject(id);

}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};