const projectService = require("../services/projectService");

// =====================================
// Validate Project ID
// =====================================

function isValidId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

// =====================================
// Get All Projects
// =====================================

const getAllProjects = async (req, res) => {

    try {

        const projects = await projectService.getAllProjects();

        res.status(200).json({
            success: true,
            data: projects
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// =====================================
// Get Project By ID
// =====================================

const getProjectById = async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    try {

        const project = await projectService.getProjectById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            data: project
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// =====================================
// Create Project
// =====================================

const createProject = async (req, res) => {

    try {

        const project = await projectService.createProject(req.body);

        res.status(201).json({
            success: true,
            message: "Project created successfully.",
            data: project
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

};

// =====================================
// Update Project
// =====================================

const updateProject = async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    try {

        const project = await projectService.updateProject(
            req.params.id,
            req.body
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully.",
            data: project
        });

    } catch (error) {

        res.status(400).json({
            success: false,
            message: error.message
        });

    }

};

// =====================================
// Delete Project
// =====================================

const deleteProject = async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    try {

        const deleted = await projectService.deleteProject(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};
