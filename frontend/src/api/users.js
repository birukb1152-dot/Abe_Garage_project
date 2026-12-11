import api from "./axios";

// Get all users
export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data.users;
};

// Get one user by ID
export const getUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data.user;
};
