// API functions for role management
import axiosClient from "./axios";

export const getRoles = async () => {
    try {
        const response = await axiosClient.get("/role");
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const getRole = async (id) => {
    try {
        const response = await axiosClient.get(`/role/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const createRole = async (roleData) => {
    try {
        const response = await axiosClient.post("/role", roleData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const updateRole = async (id, roleData) => {
    try {
        const response = await axiosClient.put(`/role/${id}`, roleData);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const deleteRole = async (id) => {
    try {
        const response = await axiosClient.delete(`/role/${id}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const assignRoleToUser = async (userId, roleId) => {
    try {
        const response = await axiosClient.post("/role/assign", { userId, roleId });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
