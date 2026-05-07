// API functions for permission management
import axiosClient from "./axios";

export const getPermissions = async () => {
    try {
        const response = await axiosClient.get("/permission");
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const getPermissionsByModule = async (module) => {
    try {
        const response = await axiosClient.get(`/permission/module/${module}`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export const togglePermission = async (id) => {
    try {
        const response = await axiosClient.patch(`/permission/${id}/toggle`);
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};
