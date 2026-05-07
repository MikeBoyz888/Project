import axios from "./axios";

export const getUserStats = async () => {
  const res = await axios.get("/stats/user");
  return res.data;
};

export const getProductStats = async () => {
  const res = await axios.get("/stats/product");
  return res.data;
};

export const getOrderStats = async () => {
  const res = await axios.get("/stats/order");
  return res.data;
};

export const getContactStats = async () => {
  const res = await axios.get("/stats/contact");
  return res.data;
};

export const getEventStats = async () => {
  const res = await axios.get("/stats/event");
  return res.data;
};
