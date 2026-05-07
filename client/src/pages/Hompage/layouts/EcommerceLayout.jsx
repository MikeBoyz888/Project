import React, { memo, lazy, Suspense, useMemo } from "react";
import Event from "../../../componets/eventComponet/Event";
import Category from "../../../componets/category/Category";
import Product from "../../../componets/product/Product";
import Loading from "../../../componets/Loading/Loading";
import SlickProduct from "../../../componets/Slick/SlickProduct";
import RecommendationSlider from "../../../componets/recommendation/RecommendationSlider";
import { FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { LuTruck } from "react-icons/lu";
import { IoShieldOutline } from "react-icons/io5";
import { ScrollReveal } from "../../../hooks/useScrollReveal";
import "./EcommerceLayout.scss";
const Blog = lazy(() => import("../../../componets/blog/Blog"));
const Slick = lazy(() => import("../../../componets/Slick/SlickBaner"));

// Helper: lighten a hex color
function lightenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + Math.round((255 - (num >> 16)) * percent / 100));
  const g = Math.min(255, ((num >> 8) & 0x00FF) + Math.round((255 - ((num >> 8) & 0x00FF)) * percent / 100));
  const b = Math.min(255, (num & 0x0000FF) + Math.round((255 - (num & 0x0000FF)) * percent / 100));
  return `#${(0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function EcommerceLayout({ dataBanner, data, category, settings, navigate }) {
  // Generate gradient colors from theme
  const categoryGradients = useMemo(() => {
    const theme = settings?.theme || {};
    const primary = theme.primaryColor || "#1976d2";
    const secondary = theme.secondaryColor || "#e91e63";
    const accent = theme.accentColor || "#ff9800";
    const success = theme.successColor || "#4caf50";
    const info = theme.infoColor || "#9c27b0";
    const danger = theme.dangerColor || "#f44336";

    return [
      `linear-gradient(135deg, ${primary}, ${lightenColor(primary, 30)})`,
      `linear-gradient(135deg, ${secondary}, ${lightenColor(secondary, 30)})`,
      `linear-gradient(135deg, ${accent}, ${lightenColor(accent, 30)})`,
      `linear-gradient(135deg, ${success}, ${lightenColor(success, 30)})`,
      `linear-gradient(135deg, ${info}, ${lightenColor(info, 30)})`,
      `linear-gradient(135deg, ${danger}, ${lightenColor(danger, 30)})`,
    ];
  }, [settings?.theme]);
  return (
    <div className="ecommerce-layout">
      {/* Top Banner + Side Promo */}
      <div className="ecom-hero-section">
        <div className="ecom-hero-content">
          <div className="ecom-main-banner">
            <Suspense fallback={<Loading />}>
              <Slick data={dataBanner} />
            </Suspense>
          </div>
          <div className="ecom-side-promos">
            <div className="ecom-promo-card ecom-promo-1">
              <h3>🔥 Flash Sale</h3>
              <p>Giảm đến 50%</p>
            </div>
            <div className="ecom-promo-card ecom-promo-2">
              <h3>🎁 Quà tặng</h3>
              <p>Mua là có quà</p>
            </div>
          </div>
        </div>
      </div>

      {/* Student/Teacher Promo Bar */}
      {settings?.features?.miniGames?.enabled && (
        <div className="ecom-promo-bar" onClick={() => navigate("/mini-games")}>
          <span className="ecom-promo-bar-icon">🎮</span>
          <span className="ecom-promo-bar-text">
            <strong>Mini Games</strong> - Chơi game nhận điểm thưởng mỗi ngày!
          </span>
          <span className="ecom-promo-bar-btn">Chơi ngay →</span>
        </div>
      )}

      {/* Category Icons Row */}
      <ScrollReveal animation="fadeUp" delay={100}>
        <div className="ecom-category-section">
          {category && <Category />}
        </div>
      </ScrollReveal>

      {/* Events */}
      <ScrollReveal animation="fadeUp" delay={150}>
        <div className="ecom-event-section">
          <Event />
        </div>
      </ScrollReveal>

      {/* Products by Category - E-commerce Style with promo banners */}
      <div className="ecom-products-section">
        {category?.map((el, index) => {
          const filteredData = data?.filter((item) => item?.category.name === el?.name);
          if (!filteredData || filteredData.length === 0) return null;
          
          return (
            <ScrollReveal
              key={el._id}
              animation={index % 2 === 0 ? "fadeLeft" : "fadeRight"}
              delay={index * 80}
            >
              <div className="ecom-category-block">
                <div className="ecom-category-header">
                  <div className="ecom-category-banner" style={{
                    background: categoryGradients[index % categoryGradients.length]
                  }}>
                    <h3>{el?.name}</h3>
                    <p>Khuyến mãi đặc biệt</p>
                  </div>
                </div>
                <div className="ecom-category-products">
                  {filteredData.length <= 4 ? (
                    <Product category={el} data={filteredData} />
                  ) : (
                    <SlickProduct data={filteredData} category={el} slidesToShow={4} />
                  )}
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Recommendation */}
      <ScrollReveal animation="zoomIn" delay={100}>
        <div className="ecom-recommendation">
          <RecommendationSlider title="🔥 Sản phẩm hot" type="trending" limit={12} />
        </div>
      </ScrollReveal>
      <ScrollReveal animation="zoomIn" delay={100}>
        <div className="ecom-recommendation">
          <RecommendationSlider title="💡 Gợi ý cho bạn" type="forYou" limit={12} />
        </div>
      </ScrollReveal>

      {/* Blog */}
      <ScrollReveal animation="fadeUp" delay={100}>
        <div className="ecom-blog-section">
          <Suspense fallback={<Loading />}>
            <Blog />
          </Suspense>
        </div>
      </ScrollReveal>

      {/* Policy */}
      <ScrollReveal animation="slideUp" delay={100}>
        <div className="ecom-policy">
          <div className="ecom-policy-item">
            <FiCheckCircle size={28} />
            <span>Chính hãng 100%</span>
          </div>
          <div className="ecom-policy-item">
            <LuTruck size={28} />
            <span>Giao hàng toàn quốc</span>
          </div>
          <div className="ecom-policy-item">
            <IoShieldOutline size={28} />
            <span>Bảo hành 12 tháng</span>
          </div>
          <div className="ecom-policy-item">
            <FiRefreshCw size={28} />
            <span>Đổi trả dễ dàng</span>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}

export default memo(EcommerceLayout);
