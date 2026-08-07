const projectService = require("../services/projectService");
const asyncHandler = require("../utils/asyncHandler");

// =====================================
// Validate Project ID
// =====================================

function isValidId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// =====================================
// Get All Projects
// =====================================

const getAllProjects = asyncHandler(async (req, res) => {

    const projects = await projectService.getAllProjects();

    res.status(200).json({
        success: true,
        message: "Projects retrieved successfully.",
        data: projects,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Get Project By ID
// =====================================

const getProjectById = asyncHandler(async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    const project = await projectService.getProjectById(req.params.id);

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    res.status(200).json({
        success: true,
        message: "Project retrieved successfully.",
        data: project,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Create Project
// =====================================

const createProject = asyncHandler(async (req, res) => {

    const project = await projectService.createProject(req.body);

    res.status(201).json({
        success: true,
        message: "Project created successfully.",
        data: project,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Update Project
// =====================================

const updateProject = asyncHandler(async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    const project = await projectService.updateProject(
        req.params.id,
        req.body
    );

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    res.status(200).json({
        success: true,
        message: "Project updated successfully.",
        data: project,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

// =====================================
// Delete Project
// =====================================

const deleteProject = asyncHandler(async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    const deleted = await projectService.deleteProject(req.params.id);

    if (!deleted) {
        return res.status(404).json({
            success: false,
            message: "Project not found.",
            meta: {
                timestamp: new Date().toISOString()
            }
        });
    }

    res.status(200).json({
        success: true,
        message: "Project deleted successfully.",
        data: null,
        meta: {
            timestamp: new Date().toISOString()
        }
    });

});

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};