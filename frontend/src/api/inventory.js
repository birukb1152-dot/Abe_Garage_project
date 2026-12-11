import api from "./axios";

// Get all inventory items
export const getInventory = async () => {
  const response = await api.get("/inventory");
  return response.data.inventory;
};

// Get one inventory item
export const getInventoryById = async (id) => {
  const response = await api.get(`/inventory/${id}`);
  return response.data.inventory;
};
