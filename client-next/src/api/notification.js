import axios from "./axios";

export const getNotifications = async (page = 1, limit = 20) => {
  try {
    const res = await axios.get(`/notification?page=${page}&limit=${limit}`);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const markAsRead = async (id) => {
  try {
    const res = await axios.put(`/notification/${id}/read`);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const markAllAsRead = async () => {
  try {
    const res = await axios.put(`/notification/read-all`);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const deleteNotification = async (id) => {
  try {
    const res = await axios.delete(`/notification/${id}`);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};
