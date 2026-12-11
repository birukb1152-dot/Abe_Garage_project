import api from "./axios";

// Issue inventory parts to a service job
export const issuePartsToServiceJob = async (data) => {
  const response = await api.post("/service-job-parts", data);
  return response.data;
};

// Get all parts used on a service job
export const getPartsUsedOnServiceJob = async (jobId) => {
  const response = await api.get(`/service-job-parts/job/${jobId}`);
  return response.data;
};

// Get available inventory parts for a service job
export const getAvailableInventoryForServiceJob = async (jobId) => {
  const response = await api.get(`/service-job-parts/job/${jobId}/inventory`);
  return response.data;
};

// Return issued parts from a service job
export const returnPartsFromServiceJob = async (id, data) => {
  const response = await api.post(`/service-job-parts/${id}/return`, data);
  return response.data;
};
