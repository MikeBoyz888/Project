const Order = require("../models/order");
const Product = require("../models/product");
const User = require("../models/user");
const LoyaltyPointService = require("./loyaltyPoint");
const Settings = require("../models/settings");
const sendMail = require("./sendMail");

const createOrder = (props) => {
  return new Promise(async (resolve, reject) => {
    const { user, products, totalPrice, finalPrice, discountAmount, promoCode, payments } = props;
    try {
      for (const item of products) {
        const product = await Product.findById(item.product);
        if (!product) {
          reject({
            success: false,
            mes: `Sản phẩm ${item.product} không tồn tại`,
          });
          return;
        }

        const selectedColor = product.color.find((c) => c.color === item.color);
        if (!selectedColor || selectedColor.quantity < item.quantity) {
          reject({
            success: false,
            mes: `Sản phẩm ${product.name} màu ${item.color} không đủ số lượng`,
          });
          return;
        }
      }

      const res = await Order.create({
        user: user._id,
        products: products,
        totalPrice: parseFloat(totalPrice),
        finalPrice: parseFloat(finalPrice || totalPrice),
        discountAmount: parseFloat(discountAmount || 0),
        promoCode: promoCode || null,
        payments: payments,
      });

      const response = await User.findById(user._id);
      if (!res) {
        reject({
          success: false,
          mes: "Có lỗi xảy ra",
        });
        return;
      }

      if (promoCode) {
        const PromoCode = require("../models/promoCode");
        const promo = await PromoCode.findOne({ code: promoCode });
        if (promo) {
          const userUsageIndex = promo.usedBy.findIndex(
            (u) => u.user.toString() === user._id.toString()
          );
          if (userUsageIndex >= 0) {
            promo.usedBy[userUsageIndex].usedCount += 1;
            promo.usedBy[userUsageIndex].usedAt = new Date();
          } else {
            promo.usedBy.push({
              user: user._id,
              usedCount: 1,
              usedAt: new Date(),
            });
          }
          promo.usageCount += 1;
          await promo.save();
        }
      }

      response.cart = [];
      await response.save();

      if (response && response.email) {
        const orderId = res._id.toString();
        const html = `
          <div style="font-family: 'Roboto', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
            <h2 style="color: #007bff; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Xin chào ${response.name || 'bạn'},</h2>
            <p>Cảm ơn bạn đã tin tưởng và đặt hàng thành công tại hệ thống của chúng tôi.</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #007bff;">
              <p style="margin: 0 0 10px 0;">Mã đơn hàng: <b><span style="color: #007bff;">${orderId}</span></b></p>
              <p style="margin: 0 0 10px 0;">Tổng thanh toán: <b style="color: #dc3545; font-size: 16px;">${(res.finalPrice || res.totalPrice).toLocaleString()} VNĐ</b></p>
              <p style="margin: 0;">Trạng thái: <b style="color: #28a745;">Chờ xử lý</b></p>
            </div>
            <p>Chúng tôi sẽ nhanh chóng kiểm tra và liên hệ để xác nhận đơn hàng của bạn trong thời gian sớm nhất.</p>
            <p>Vui lòng theo dõi email và điện thoại để nhận thông tin mới nhất.</p>
            <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
            <p style="margin: 0; color: #666;">Trân trọng,</p>
            <p style="margin: 5px 0 0 0; font-weight: bold; color: #333;">Đội ngũ chăm sóc khách hàng</p>
          </div>
        `;
        await sendMail({ email: response.email, subject: `Xác nhận đặt hàng thành công - Mã Đơn: ${orderId}`, html: html });
      }

      resolve(res);
    } catch (e) {
      reject(e);
    }
  });
};

const buildOrderQuery = async ({ status, search, payments }) => {
  const query = {};
  if (status) query.status = status;
  if (payments) query.payments = payments;
  if (search && search.trim() !== '') {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(search);
    if (isObjectId) {
      query._id = search;
    } else {
      const userIds = await User.find({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } }
        ]
      }).distinct('_id');
      query.user = { $in: userIds };
    }
  }
  return query;
};

const getOrders = {
  getOrders: async ({ page, limit, status, search, payments }) => {
    return new Promise(async (resolve, reject) => {
      try {
        const query = await buildOrderQuery({ status, search, payments });
        const skip = (page - 1) * limit;
        const orders = await Order.find(query)
          .populate({
            path: "user",
            select: "name phone address email"
          })
          .populate({
            path: "products.product",
            select: "name price image color"
          })
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 })
          .lean()
          .exec();
        if (!orders) {
          reject({
            success: false,
            mes: "Có lỗi xảy ra",
          });
          return;
        }

        resolve(orders);
      } catch (e) {
        reject({
          success: false,
          mes: e.message,
        });
      }
    });
  },
  countOrders: async ({ status, search, payments } = {}) => {
    try {
      const query = await buildOrderQuery({ status, search, payments });
      return await Order.countDocuments(query);
    } catch (e) {
      throw new Error("Có lỗi xảy ra khi đếm số lượng đơn hàng.");
    }
  },
};

const getOrderUser = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await Order.find({ user: id }).populate("products.product");
      if (!res) {
        reject({
          success: false,
          mes: "Có lỗi xảy ra",
        });
        return;
      }
      resolve(res);
    } catch (e) {
      reject(e);
    }
  });
};
const getOrdersDasboard = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await Order.find().select('-user');

      if (!res) {
        reject({
          success: false,
          mes: "Có lỗi xảy ra",
        });
        return;
      }
      resolve(res);
    } catch (e) {
      console.log(e)
      reject(e);

    }
  });
};
const cancleOrder = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await Order.findById(id).populate("products.product").populate("user", "name email");
      if (!res) {
        reject({
          success: false,
          mes: "Không tìm thấy đơn hàng",
        });
        return;
      }

      if (res.status !== "Chờ xử lý") {
        reject({
          success: false,
          mes: "Chỉ có thể hủy đơn hàng chờ xử lý",
        });
        return;
      }

      for (const el of res.products) {
        const product = await Product.findById(el.product._id);
        if (product) {
          const selectedColor = product.color.find((c) => c.color === el.color);
          if (selectedColor) {
            selectedColor.quantity += el.quantity;
          }
          product.sold_out -= el.quantity;
          await product.save();
        }
      }

      res.status = "Đã hủy";
      await res.save();

      if (res.user && res.user.email) {
        const orderId = res._id.toString();
        const html = `
          <div style="font-family: 'Roboto', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
            <h2 style="color: #dc3545; border-bottom: 2px solid #dc3545; padding-bottom: 10px;">Xin chào ${res.user.name || 'bạn'},</h2>
            <p>Đơn hàng của bạn đã được <b>hủy thành công</b> trên hệ thống.</p>
            <div style="background-color: #fcf1f1; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #dc3545;">
              <p style="margin: 0 0 10px 0;">Mã đơn hàng: <b>${orderId}</b></p>
              <p style="margin: 0 0 10px 0;">Tổng giá trị: <b style="color: #333;">${(res.finalPrice || res.totalPrice).toLocaleString()} VNĐ</b></p>
              <p style="margin: 0;">Trạng thái hiện tại: <b style="color: #dc3545;">Đã hủy</b></p>
            </div>
            <p>Nếu bạn có bất kỳ thắc mắc nào, hoặc muốn đặt lại đơn hàng mới, xin vui lòng truy cập hệ thống hoặc liên hệ với chúng tôi.</p>
            <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
            <p style="margin: 0; color: #666;">Trân trọng,</p>
            <p style="margin: 5px 0 0 0; font-weight: bold; color: #333;">Đội ngũ chăm sóc khách hàng</p>
          </div>
        `;
        await sendMail({ email: res.user.email, subject: `Thông báo hủy đơn hàng - Mã Đơn: ${orderId}`, html: html });
      }

      resolve(res);
    } catch (e) {
      reject(e);
    }
  });
};
const deleteOrder = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await Order.findById(id);
      if (!res) {
        reject({
          success: false,
          mes: "Không tìm thấy đơn hàng",
        });
        return;
      }
      await Order.findByIdAndDelete(id);
      resolve(res);
    } catch (e) {
      reject(e);
    }
  });
};
const updateStatusOrder = (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const order = await Order.findById(id).populate({
        path: "products.product",
        model: "Product",
        select: "name price color",
      }).populate({
        path: "user",
        model: "User",
        select: "name email",
      });
      if (!order) {
        reject({
          success: false,
          mes: "Không tìm thấy đơn hàng",
        });
        return;
      }

      if (order.status === "Chờ xử lý" && data.status === "Đã xác nhận") {
        let checkquantity = true;
        for (const el of order.products) {
          const product = await Product.findById(el.product._id);
          const selectedColor = product.color.find((c) => c.color === el.color);
          if (!selectedColor || selectedColor.quantity < el.quantity) {
            checkquantity = false;
            break;
          }
        }
        if (!checkquantity) {
          reject({
            success: false,
            mes: "không đủ số lượng",
          });
          return;
        }

        for (const el of order.products) {
          const product = await Product.findById(el.product._id);
          const selectedColor = product.color.find((c) => c.color === el.color);
          if (selectedColor) {
            selectedColor.quantity -= el.quantity;
          }
          product.sold_out += el.quantity;
          await product.save();
        }
      }

      const previousStatus = order.status;
      order.status = data.status;
      if (data.cancelReason) order.cancelReason = data.cancelReason;
      await order.save();

      if (previousStatus !== data.status && data.status !== "Đã hủy") {
        if (order.user && order.user.email) {
          const orderId = order._id.toString();
          let statusText = data.status;
          let color = "#007bff";
          let extraMessage = "Đơn hàng của bạn đang được xử lý.";
          
          if (data.status === "Đã xác nhận") {
             color = "#28a745";
             extraMessage = "Đơn hàng của bạn đã được xác nhận và đang trong quá trình chuẩn bị.";
          } else if (data.status === "Đã chuyển hàng") {
             color = "#17a2b8";
             extraMessage = "Đơn hàng của bạn đã được giao cho đơn vị vận chuyển. Vui lòng chú ý điện thoại.";
          } else if (data.status === "Đã giao") {
             color = "#28a745";
             extraMessage = "Đơn hàng của bạn đã được giao thành công. Cảm ơn bạn đã mua sắm cùng chúng tôi!";
          }

          const html = `
            <div style="font-family: 'Roboto', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
              <h2 style="color: ${color}; border-bottom: 2px solid ${color}; padding-bottom: 10px;">Xin chào ${order.user.name || 'bạn'},</h2>
              <p>Trạng thái đơn hàng của bạn vừa được cập nhật hệ thống.</p>
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid ${color};">
                <p style="margin: 0 0 10px 0;">Mã đơn hàng: <b><span style="color: ${color};">${orderId}</span></b></p>
                <p style="margin: 0;">Trạng thái mới: <b style="color: ${color};">${statusText}</b></p>
              </div>
              <p>${extraMessage}</p>
              <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
              <p style="margin: 0; color: #666;">Trân trọng,</p>
              <p style="margin: 5px 0 0 0; font-weight: bold; color: #333;">Đội ngũ chăm sóc khách hàng</p>
            </div>
          `;
          await sendMail({ email: order.user.email, subject: `Cập nhật trạng thái đơn hàng - Mã Đơn: ${orderId}`, html: html });
        }
      }

      if (previousStatus !== "Đã hủy" && data.status === "Đã hủy") {
        if (order.user && order.user.email) {
          const orderId = order._id.toString();
          const html = `
            <div style="font-family: 'Roboto', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 8px;">
              <h2 style="color: #dc3545; border-bottom: 2px solid #dc3545; padding-bottom: 10px;">Xin chào ${order.user.name || 'bạn'},</h2>
              <p>Rất tiếc phải thông báo rằng đơn hàng của bạn đã bị <b>Hủy</b> bởi hệ thống hoặc theo yêu cầu.</p>
              <div style="background-color: #fcf1f1; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #dc3545;">
                <p style="margin: 0 0 10px 0;">Mã đơn hàng: <b>${orderId}</b></p>
                <p style="margin: 0 0 10px 0;">Tổng giá trị: <b style="color: #333;">${(order.finalPrice || order.totalPrice).toLocaleString()} VNĐ</b></p>
                <p style="margin: 0 0 10px 0;">Trạng thái hiện tại: <b style="color: #dc3545;">Đã bị hủy</b></p>
                ${data.cancelReason ? `<p style="margin: 0; color: #dc3545;"><b>Lý do hủy:</b> ${data.cancelReason}</p>` : ''}
              </div>
              <p>Mọi khoản thanh toán (nếu có) sẽ được hoàn trả theo chính sách của chúng tôi. Nếu bạn cần hỗ trợ thêm, vui lòng liên hệ ngay với CSKH.</p>
              <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
              <p style="margin: 0; color: #666;">Trân trọng,</p>
              <p style="margin: 5px 0 0 0; font-weight: bold; color: #333;">Đội ngũ chăm sóc khách hàng</p>
            </div>
          `;
          await sendMail({ email: order.user.email, subject: `Thông báo trạng thái đơn hàng: Bị hủy - Mã Đơn: ${orderId}`, html: html });
        }
      }

      if (previousStatus !== "Đã giao" && data.status === "Đã giao") {
        try {
          const settings = await Settings.findOne();
          if (settings?.features?.loyaltyProgram?.enabled) {
            const orderValue = order.finalPrice || order.totalPrice;
            await LoyaltyPointService.addPointsFromOrder(
              order.user,
              orderValue,
              order._id
            );
          }
        } catch (loyaltyError) {
          console.log("Error adding loyalty points:", loyaltyError);
        }
      }

      resolve(order);
    } catch (e) {
      reject(e);
    }
  });
};

module.exports = {
  createOrder,
  getOrders,
  getOrderUser,
  cancleOrder,
  deleteOrder,
  updateStatusOrder,
  getOrdersDasboard
};
