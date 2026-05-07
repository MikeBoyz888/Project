const Settings = require("../models/settings");
const { saveImage, deleteImage } = require("../config/uploadUtils");

// Get all settings
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    // Nếu không có settings, tạo default
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update settings
const updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    // Nếu không có settings, tạo mới
    if (!settings) {
      settings = new Settings(req.body);
    } else {
      // Update các field được cung cấp
      Object.keys(req.body).forEach((key) => {
        if (key !== "_id" && key !== "__v" && key !== "createdAt") {
          settings[key] = req.body[key];
        }
      });
    }

    await settings.save();
    
    res.status(200).json({
      success: true,
      message: "Cập nhật cài đặt thành công",
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update specific feature toggle
const toggleFeature = async (req, res) => {
  try {
    const { featureKey, enabled } = req.body;

    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings();
    }

    // Ví dụ: featureKey = "features.promoCode.enabled"
    const keys = featureKey.split(".");
    let obj = settings;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) {
        obj[keys[i]] = {};
      }
      obj = obj[keys[i]];
    }
    
    obj[keys[keys.length - 1]] = enabled;
    await settings.save();

    res.status(200).json({
      success: true,
      message: "Cập nhật tính năng thành công",
      data: settings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get public settings (không cần auth)
const getPublicSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }

    // Chỉ return public fields
    const publicSettings = {
      websiteName: settings.websiteName,
      websiteLogo: settings.websiteLogo,
      websiteDescription: settings.websiteDescription,
      companyEmail: settings.companyEmail,
      companyPhone: settings.companyPhone,
      companyAddress: settings.companyAddress,
      socialLinks: settings.socialLinks,
      fchatUrl: settings.fchatUrl,
      googleClientId: settings.googleClientId,
      seo: settings.seo,
      features: settings.features,
      loyalty: settings.loyalty,
      promoCode: settings.promoCode,
      introSection: settings.introSection,
      miniGames: settings.miniGames,
      maintenanceMode: settings.maintenanceMode,
      maintenanceMessage: settings.maintenanceMessage,
      homepageLayout: settings.homepageLayout,
      header: settings.header,
      theme: settings.theme,
    };

    res.status(200).json({
      success: true,
      data: publicSettings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload logo
const uploadLogo = async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: "Không có ảnh" });
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    // Xóa logo cũ nếu là local file
    if (settings.websiteLogo && settings.websiteLogo.startsWith("/uploads/")) {
      const oldFilename = settings.websiteLogo.split("/").pop();
      const oldPublicId = oldFilename.split(".").slice(0, -1).join(".");
      deleteImage(oldPublicId, "settings");
    }

    // Lưu ảnh mới
    const result = saveImage(image, "settings");
    settings.websiteLogo = result.url;
    await settings.save();

    res.status(200).json({
      success: true,
      message: "Upload logo thành công",
      data: { url: result.url },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Upload OG image
const uploadOgImage = async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: "Không có ảnh" });
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    // Xóa ảnh cũ nếu là local file
    if (settings.seo?.ogImage && settings.seo.ogImage.startsWith("/uploads/")) {
      const oldFilename = settings.seo.ogImage.split("/").pop();
      const oldPublicId = oldFilename.split(".").slice(0, -1).join(".");
      deleteImage(oldPublicId, "settings");
    }

    // Lưu ảnh mới
    const result = saveImage(image, "settings");
    if (!settings.seo) settings.seo = {};
    settings.seo.ogImage = result.url;
    await settings.save();

    res.status(200).json({
      success: true,
      message: "Upload ảnh OG thành công",
      data: { url: result.url },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getSettings,
  updateSettings,
  toggleFeature,
  getPublicSettings,
  uploadLogo,
  uploadOgImage,
};