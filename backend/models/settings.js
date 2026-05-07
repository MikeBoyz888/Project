const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    // Website General Settings
    websiteName: {
      type: String,
      default: "TopPhone",
    },
    websiteLogo: {
      type: String,
      default: "",
    },
    websiteDescription: {
      type: String,
      default: "E-commerce website for phones",
    },
    companyEmail: {
      type: String,
      default: "",
    },
    companyPhone: {
      type: String,
      default: "",
    },
    companyAddress: {
      type: String,
      default: "",
    },

    // Social Links
    socialLinks: {
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
      zalo: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
    },

    // Fchat Configuration
    fchatUrl: {
      type: String,
      default: "",
    },

    // Google OAuth Client ID
    googleClientId: {
      type: String,
      default: "",
    },

    // SEO Configuration
    seo: {
      siteUrl: { type: String, default: "" },
      defaultTitle: { type: String, default: "" },
      defaultDescription: { type: String, default: "" },
      defaultKeywords: { type: String, default: "" },
      ogImage: { type: String, default: "" },
      googleAnalyticsId: { type: String, default: "" },
    },

    // Homepage Intro Section
    introSection: {
      enabled: { type: Boolean, default: true },
      title: { type: String, default: "TopPhone" },
      titleColors: { type: [String], default: ["#ffffff", "#ff0000", "#00ff00", "#0000ff", "#ff69b4", "#800080"] },
      description: { type: String, default: "Tại TopPhone, khách hàng yêu mến hệ sinh thái Apple sẽ tìm thấy đầy đủ và đa dạng nhất các sản phẩm như iPhone, iPad, Apple Watch, MacBook và các phụ kiện Apple... với không gian mua sắm đẳng cấp, hiện đại." },
      videoUrl: { type: String, default: "" },
      showVideo: { type: Boolean, default: true },
    },

    // Homepage Layout Configuration
    homepageLayout: {
      type: String,
      enum: [
        "default",       // Mẫu hiện tại (dark, Apple store style)
        "ecommerce",     // Mẫu CellphoneS/TGDD (light, grid categories + banner promotions)
        "minimal",       // Mẫu tối giản
        "magazine",      // Mẫu tạp chí / tin tức
        "showcase",      // Mẫu showcase sản phẩm nổi bật
        "landing-page",
        "b2b-corporate",
        "creative-portfolio",
        "fashion-lookbook",
        "fmcg-grocery",
        "gaming-esports",
        "health-beauty",
        "tech-startup"
      ],
      default: "default",
    },

    // Header Layout Configuration (colors moved to theme)
    header: {
      logoSize: { type: Number, default: 50 },
      logoPosition: { type: String, enum: ["left", "center", "top"], default: "left" },
      headerHeight: { type: Number, default: 80 },
      stickyHeader: { type: Boolean, default: true },
      menuSpacing: { type: Number, default: 20 },
      layoutStyle: { 
        type: String, 
        enum: [
          "modern", 
          "classic", 
          "minimal", 
          "bold", 
          "compact",
          "centered", 
          "split", 
          "mega", 
          "sidebar", 
          "topbar", 
          "transparent", 
          "floating", 
          "vertical"
        ], 
        default: "modern" 
      },
      showSearchBar: { type: Boolean, default: true },
      showWishlist: { type: Boolean, default: true },
      transparentOnTop: { type: Boolean, default: false },
      dropShadow: { type: Boolean, default: true },
    },

    // Feature Toggle - Mã Giảm Giá
    features: {
      promoCode: {
        enabled: { type: Boolean, default: true },
        description: { type: String, default: "Mã giảm giá" },
      },
      // Feature Toggle - Tích Điểm
      loyaltyProgram: {
        enabled: { type: Boolean, default: true },
        description: { type: String, default: "Chương trình tích điểm" },
      },
      // Feature Toggle - Mini Games
      miniGames: {
        enabled: { type: Boolean, default: true },
        description: { type: String, default: "Mini games - quay bánh xe" },
      },
    },

    // Loyalty Program Configuration
    loyalty: {
      pointsPerDong: { type: Number, default: 1 }, // 1 VND = ? point
      pointExpiryDays: { type: Number, default: 365 }, // Điểm hết hạn sau bao nhiêu ngày
      pointsForReferral: { type: Number, default: 500 }, // Điểm nhận khi refer bạn
      enableTierSystem: { type: Boolean, default: true },
      // Tier Configuration
      tiers: {
        bronze: {
          name: { type: String, default: "Bronze" },
          minSpent: { type: Number, default: 0 }, // VND
          pointMultiplier: { type: Number, default: 1.0 },
          bonusPointsOnTierUp: { type: Number, default: 100 },
        },
        silver: {
          name: { type: String, default: "Silver" },
          minSpent: { type: Number, default: 5000000 },
          pointMultiplier: { type: Number, default: 1.2 },
          bonusPointsOnTierUp: { type: Number, default: 200 },
        },
        gold: {
          name: { type: String, default: "Gold" },
          minSpent: { type: Number, default: 20000000 },
          pointMultiplier: { type: Number, default: 1.5 },
          bonusPointsOnTierUp: { type: Number, default: 500 },
        },
        platinum: {
          name: { type: String, default: "Platinum" },
          minSpent: { type: Number, default: 50000000 },
          pointMultiplier: { type: Number, default: 2.0 },
          bonusPointsOnTierUp: { type: Number, default: 1000 },
        },
      },
    },

    // Mini Games Configuration
    miniGames: {
      dailyPlayLimit: { type: Number, default: 3 }, // Lượt chơi tối đa/ngày
      dailyMaxPoints: { type: Number, default: 500 }, // Điểm tối đa có thể thắng/ngày
      weeklyMaxPoints: { type: Number, default: 2500 }, // Điểm tối đa có thể thắng/tuần
      pointsPerFreePlay: { type: Number, default: 10 }, // Giá điểm cho mỗi lượt chơi trả phí
      spinWheelEnabled: { type: Boolean, default: true },
      spinWheelFreePlayLimit: { type: Number, default: 1 }, // Lượt miễn phí/ngày
      scratchCardEnabled: { type: Boolean, default: true },
      scratchCardFreePlayLimit: { type: Number, default: 1 }, // Lượt miễn phí/ngày
      mysteryBoxEnabled: { type: Boolean, default: true },
      mysteryBoxFreePlayLimit: { type: Number, default: 1 }, // Lượt miễn phí/ngày
      quizGameEnabled: { type: Boolean, default: true },
      quizGameFreePlayLimit: { type: Number, default: 1 }, // Lượt miễn phí/ngày
      luckyDrawEnabled: { type: Boolean, default: true },
      luckyDrawFreePlayLimit: { type: Number, default: 1 }, // Lượt miễn phí/ngày
      rewardResetTime: { type: String, default: "00:00" }, // HH:mm format
    },

    // Promo Code Configuration
    promoCode: {
      maxDiscountPercentage: { type: Number, default: 50 }, // Tối đa % giảm
      maxFixedDiscount: { type: Number, default: 500000 }, // Tối đa tiền giảm
      defaultValidityDays: { type: Number, default: 30 }, // Hiệu lực mặc định
    },

    // Email Configuration
    email: {
      smtpHost: { type: String, default: "" },
      smtpPort: { type: Number, default: 587 },
      smtpUser: { type: String, default: "" },
      smtpPassword: { type: String, default: "" },
      enableEmailNotification: { type: Boolean, default: false },
    },

    // Theme Configuration
    theme: {
      primaryColor: { type: String, default: "#007bff" },
      secondaryColor: { type: String, default: "#6c757d" },
      accentColor: { type: String, default: "#28a745" },
      successColor: { type: String, default: "#28a745" },
      dangerColor: { type: String, default: "#dc3545" },
      warningColor: { type: String, default: "#ffc107" },
      infoColor: { type: String, default: "#17a2b8" },
      backgroundColor: { type: String, default: "#ffffff" },
      backgroundSecondaryColor: { type: String, default: "#f8f9fa" },
      surfaceColor: { type: String, default: "#ffffff" },
      cardBackgroundColor: { type: String, default: "#ffffff" },
      textColor: { type: String, default: "#212529" },
      textSecondaryColor: { type: String, default: "#6c757d" },
      textLightColor: { type: String, default: "#868e96" },
      borderColor: { type: String, default: "#dee2e6" },
      borderLightColor: { type: String, default: "#e9ecef" },
      hoverColor: { type: String, default: "#0056b3" },
      shadowColor: { type: String, default: "rgba(0, 0, 0, 0.1)" },
      overlayColor: { type: String, default: "rgba(0, 0, 0, 0.5)" },
      linkColor: { type: String, default: "#007bff" },
      linkHoverColor: { type: String, default: "#0056b3" },
      buttonPrimaryBg: { type: String, default: "#007bff" },
      buttonPrimaryText: { type: String, default: "#ffffff" },
      buttonSecondaryBg: { type: String, default: "#6c757d" },
      buttonSecondaryText: { type: String, default: "#ffffff" },
      inputBorderColor: { type: String, default: "#ced4da" },
      inputBackgroundColor: { type: String, default: "#ffffff" },
      inputTextColor: { type: String, default: "#212529" },
      footerBackgroundColor: { type: String, default: "#1a1a1a" },
      footerTextColor: { type: String, default: "#ffffff" },
      headerBackgroundColor: { type: String, default: "#1a1a1a" },
      headerTextColor: { type: String, default: "#ffffff" },
      headerHoverColor: { type: String, default: "#ff6b6b" },
      headerFontFamily: { type: String, default: "'Roboto', sans-serif" },
      headerFontSize: { type: Number, default: 16 },
      borderRadius: { type: Number, default: 8 },
      fontFamily: { type: String, default: "'Roboto', sans-serif" },
      fontSize: { type: Number, default: 16 },
    },

    // Other Settings
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: "Website đang bảo trì" },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Settings", settingsSchema);