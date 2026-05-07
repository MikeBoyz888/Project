import axios from "./axios";

export const createContact = async (data) => {
  try {
    const res = await axios.post("/contact/create", data);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const getContacts = async (query = {}) => {
  try {
    const { page = 1, limit = 20, status } = query;
    let url = `/contact/get-all?page=${page}&limit=${limit}`;
    if (status) url += `&status=${status}`;
    const res = await axios.get(url);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const updateContactStatus = async (id, data) => {
  try {
    const res = await axios.put(`/contact/update/${id}`, data);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

export const deleteContact = async (id) => {
  try {
    const res = await axios.delete(`/contact/delete/${id}`);
    return res.data;
  } catch (e) {
    console.log(e);
    throw e;
  }
};
