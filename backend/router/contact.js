const router = require("express").Router();
const Joi = require("joi");
const contactController = require("../controller/contact");
const validateDto = require("../middleware/validate");
const { stringReq } = require("../middleware/JoiSheme");
const { verifyToken, hasPermission } = require("../middleware/auth");

// Public - user submit contact
router.post(
  "/create",
  validateDto(
    Joi.object({
      name: stringReq,
      phone: stringReq,
      message: Joi.string().allow(null, "").optional(),
      productId: Joi.string().allow(null, "").optional(),
      productName: Joi.string().allow(null, "").optional(),
    })
  ),
  contactController.createContact
);

// Admin - get all contacts
router.get("/get-all", verifyToken, hasPermission("contacts.read"), contactController.getContacts);

// Admin - update contact status
router.put(
  "/update/:id",
  verifyToken,
  hasPermission("contacts.update"),
  validateDto(
    Joi.object({
      status: Joi.string().valid("pending", "contacted", "resolved").required(),
      note: Joi.string().allow(null, "").optional(),
    })
  ),
  contactController.updateContactStatus
);

// Admin - delete contact
router.delete("/delete/:id", verifyToken, hasPermission("contacts.delete"), contactController.deleteContact);

module.exports = router;
