const User = require("../models/user");
const Role = require("../models/Role");
const Product = require("../models/product");
const Order = require("../models/order");
const Contact = require("../models/contact");
const Event = require("../models/event");

const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminRole = await Role.findOne({ code: 'admin' });
    const totalAdmins = adminRole ? await User.countDocuments({ role: adminRole._id }) : 0;
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0,0,0,0);
    const newMembers = await User.countDocuments({ createdAt: { $gte: startOfMonth } });

    return res.status(200).json({
      success: true,
      stats: { totalUsers, totalAdmins, newMembers }
    });
  } catch (e) {
    return res.status(500).json({ success: false, mes: e.message });
  }
};

const getProductStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const discountedProducts = await Product.countDocuments({ discount: { $gt: 0 } });
    
    const result = await Product.aggregate([
      { $group: { _id: null, avgPrice: { $avg: "$price" } } }
    ]);
    const avgPrice = result.length > 0 ? Math.round(result[0].avgPrice) : 0;

    return res.status(200).json({
      success: true,
      stats: { totalProducts, discountedProducts, avgPrice }
    });
  } catch (e) {
    return res.status(500).json({ success: false, mes: e.message });
  }
};

const getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const successfulOrders = await Order.countDocuments({ status: "Đã giao" });
    
    const revenueResult = await Order.aggregate([
      { $match: { status: { $nin: ["Đã hủy", "Chờ xử lý"] } } },
      { $group: { _id: null, totalRevenue: { $sum: { $toDouble: { $ifNull: ["$finalPrice", "$totalPrice"] } } } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    return res.status(200).json({
      success: true,
      stats: { totalOrders, successfulOrders, totalRevenue }
    });
  } catch (e) {
    return res.status(500).json({ success: false, mes: e.message });
  }
};

const getContactStats = async (req, res) => {
  try {
    const totalContacts = await Contact.countDocuments();
    const pendingContacts = await Contact.countDocuments({ status: "pending" });
    const resolvedContacts = await Contact.countDocuments({ status: "resolved" });

    return res.status(200).json({
      success: true,
      stats: { totalContacts, pendingContacts, resolvedContacts }
    });
  } catch (e) {
    return res.status(500).json({ success: false, mes: e.message });
  }
};

const getEventStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const activeEvents = await Event.countDocuments({ isActive: true });
    const inactiveEvents = await Event.countDocuments({ isActive: false });

    return res.status(200).json({
      success: true,
      stats: { totalEvents, activeEvents, inactiveEvents }
    });
  } catch (e) {
    return res.status(500).json({ success: false, mes: e.message });
  }
};

module.exports = {
  getUserStats,
  getProductStats,
  getOrderStats,
  getContactStats,
  getEventStats
};
