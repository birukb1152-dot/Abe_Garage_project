import api from "./axios";

// Get service jobs with optional filters and pagination
export const getServiceJobs = async (params = {}) => {
  const response = await api.get("/service-jobs", { params });

  return response.data;
};

// Get one service job
export const getServiceJobById = async (id) => {
  const response = await api.get(`/service-jobs/${id}`);

  return response.data.serviceJob;
};

// Create a service job
export const createServiceJob = async (jobData) => {
  const response = await api.post("/service-jobs", jobData);

  return response.data;
};

// Update a service job
export const updateServiceJob = async (id, jobData) => {
  const response = await api.put(`/service-jobs/${id}`, jobData);

  return response.data;
};

// Delete a service job
export const deleteServiceJob = async (id) => {
  const response = await api.delete(`/service-jobs/${id}`);

  return response.data;
};
