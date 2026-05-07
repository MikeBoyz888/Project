const Contact = require("../models/contact");
const Settings = require("../models/settings");
const sendMail = require("./sendMail");

const createContact = async (data) => {
  try {
    const contact = await Contact.create({
      name: data.name,
      phone: data.phone,
      message: data.message || "",
      product: data.productId || undefined,
      productName: data.productName || "",
    });

    // Send email notification to admin
    try {
      const settings = await Settings.findOne();
      const adminEmail = settings?.companyEmail || settings?.email?.smtpUser;
      if (adminEmail) {
        const productInfo = data.productName ? `<p><strong>Sản phẩm:</strong> ${data.productName}</p>` : "";
        const messageInfo = data.message ? `<p><strong>Tin nhắn:</strong> ${data.message}</p>` : "";
        
        await sendMail({
          email: adminEmail,
          subject: `🔔 Liên hệ mới từ ${data.name} - ${data.productName || "Tư vấn chung"}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 8px 8px 0 0;">
                <h2 style="color: white; margin: 0;">📞 Yêu cầu liên hệ mới</h2>
              </div>
              <div style="background: #ffffff; padding: 24px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #555; width: 120px;">Họ tên:</td>
                    <td style="padding: 8px 0; color: #333;">${data.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; font-weight: bold; color: #555;">Số điện thoại:</td>
                    <td style="padding: 8px 0; color: #333;">
                      <a href="tel:${data.phone}" style="color: #1890ff; text-decoration: none;">${data.phone}</a>
                    </td>
                  </tr>
                </table>
                ${productInfo}
                ${messageInfo}
                <hr style="border: none; border-top: 1px solid #eee; margin: 16px 0;" />
                <p style="color: #888; font-size: 12px;">
                  Thời gian: ${new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                </p>
                <a href="${process.env.CLIENT_URL}/quan-tri" 
                   style="display: inline-block; padding: 10px 20px; background: #1890ff; color: white; 
                          text-decoration: none; border-radius: 4px; margin-top: 8px;">
                  Xem trong Admin
                </a>
              </div>
            </div>
          `,
        });
      }
    } catch (emailErr) {
      console.error("Failed to send contact notification email:", emailErr);
      // Don't fail the contact creation if email fails
    }

    return { success: true, contact };
  } catch (err) {
    throw err;
  }
};

const getContacts = async (query = {}) => {
  try {
    const { page = 1, limit = 20, status } = query;
    const filter = {};
    if (status) filter.status = status;

    const contacts = await Contact.find(filter)
      .populate("product", "name slug image price")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Contact.countDocuments(filter);

    return {
      success: true,
      contacts,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
    };
  } catch (err) {
    throw err;
  }
};

const updateContactStatus = async (id, data) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      id,
      { status: data.status, note: data.note || "" },
      { new: true }
    ).populate("product", "name slug image price");

    if (!contact) {
      return { success: false, message: "Không tìm thấy liên hệ" };
    }

    return { success: true, contact };
  } catch (err) {
    throw err;
  }
};

const deleteContact = async (id) => {
  try {
    const contact = await Contact.findByIdAndDelete(id);
    if (!contact) {
      return { success: false, message: "Không tìm thấy liên hệ" };
    }
    return { success: true };
  } catch (err) {
    throw err;
  }
};

module.exports = {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
};
