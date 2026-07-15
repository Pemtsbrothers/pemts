const projectModel = require("../models/projectModel");

const getAllProjects = () => {
    return projectModel.getAllProjects();
};

const getProjectById = (id) => {
    return projectModel.getProjectById(id);
};

const createProject = (projectData) => {
    const { name, category, status, description } = projectData;

    if (!name) {
        throw new Error("Project name is required.");
    }

    return projectModel.createProject({
        name,
        category: category || "",
        status: status || "Planning",
        description: description || ""
    });
};

const updateProject = (id, projectData) => {
    return projectModel.updateProject(id, projectData);
};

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
