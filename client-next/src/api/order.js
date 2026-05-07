import axios from "./axios";
export const createOrder = async (data) => {
  try {
    const res = await axios.post("/order/create-order", data);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};
export const getOrders = async (page, filters = {}) => {
  try {
    let url = `/order/get-orders?page=${page}`;
    if (filters.search) url += `&search=${filters.search}`;
    if (filters.status) url += `&status=${filters.status}`;
    if (filters.payments) url += `&payments=${filters.payments}`;
    const res = await axios.get(url);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};
export const getOrderDasboard = async () => {
  try {
    const res = await axios.get("/order/get-order-dasboard");
    return res.data;
  } catch (e) {
    console.log(e);
  }
};

export const getOrderUser = async (id) => {
  try {
    const res = await axios.get(`/order/get-order-user/${id}`);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};

export const cancleOrderUser = async (id) => {
  try {
    const res = await axios.patch(`/order/cancle-order/${id}`);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};

export const deleteOrder = async (id) => {
  try {
    const res = await axios.delete(`/order/delete-order/${id}`);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};
export const updateStatusOrder = async (id, data) => {
  try {
    const res = await axios.patch(`/order/update-order/${id}`, data);
    return res.data;
  } catch (e) {
    console.log(e);
  }
};
