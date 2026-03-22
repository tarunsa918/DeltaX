"use client";
import { createContext, useContext, useState } from "react";
import api from "@/lib/axios";

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/projects");
      setProjects(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectById = async (id) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/projects/${id}`);  // hits /:projectId
      setCurrentProject(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (projectData) => {
    const { data } = await api.post("/projects", projectData);
    setProjects((prev) => [...prev, data]);
    return data;
  };

  const deleteProject = async (id) => {
    await api.delete(`/projects/${id}`);  // hits /:projectId
    setProjects((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <ProjectContext.Provider value={{
      projects, currentProject, loading,
      fetchProjects, fetchProjectById, createProject, deleteProject,
    }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => useContext(ProjectContext);