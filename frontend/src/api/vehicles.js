import api from "./axios";

// Get all vehicles
export const getVehicles = async () => {
  const response = await api.get("/vehicles");
  return response.data.vehicles;
};

// Get one vehicle by ID
export const getVehicleById = async (id) => {
  const response = await api.get(`/vehicles/${id}`);
  return response.data.vehicle;
};

// Create a vehicle
export const createVehicle = async (vehicleData) => {
  const response = await api.post("/vehicles", vehicleData);
  return response.data;
};

// Update a vehicle
export const updateVehicle = async (id, vehicleData) => {
  const response = await api.put(`/vehicles/${id}`, vehicleData);
  return response.data;
};

// Delete a vehicle
export const deleteVehicle = async (id) => {
  const response = await api.delete(`/vehicles/${id}`);
  return response.data;
};
