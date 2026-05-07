const ContactService = require("../service/contact");
const { createNotification } = require("../service/notification");

const createContact = async (req, res) => {
  try {
    const response = await ContactService.createContact(req.body);

    // Tạo thông báo cho admin
    if (response.success) {
      try {
        await createNotification({
          type: "contact",
          title: "Liên hệ mới",
          message: `${req.body.name || "Khách"} - ${req.body.phone || ""}: ${(req.body.message || "").substring(0, 80)}`,
          data: { contactId: response.data?._id },
        });
      } catch (err) {
        console.log("Notification error:", err.message);
      }
    }

    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      success: false,
      mes: e.message || "Có lỗi xảy ra",
    });
  }
};

const getContacts = async (req, res) => {
  try {
    const response = await ContactService.getContacts(req.query);
    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      success: false,
      mes: e.message || "Có lỗi xảy ra",
    });
  }
};

const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await ContactService.updateContactStatus(id, req.body);
    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      success: false,
      mes: e.message || "Có lỗi xảy ra",
    });
  }
};

const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await ContactService.deleteContact(id);
    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      success: false,
      mes: e.message || "Có lỗi xảy ra",
    });
  }
};

module.exports = {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
};
