import React, { memo, lazy, Suspense } from "react";
import Event from "../../../componets/eventComponet/Event";
import Category from "../../../componets/category/Category";
import Product from "../../../componets/product/Product";
import Loading from "../../../componets/Loading/Loading";
import SlickProduct from "../../../componets/Slick/SlickProduct";
import RecommendationSlider from "../../../componets/recommendation/RecommendationSlider";
import { FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { LuTruck } from "react-icons/lu";
import { IoShieldOutline } from "react-icons/io5";
import "./MagazineLayout.scss";
const Blog = lazy(() => import("../../../componets/blog/Blog"));
const Slick = lazy(() => import("../../../componets/Slick/SlickBaner"));

function MagazineLayout({ dataBanner, data, category, settings, navigate }) {
  return (
    <div className="magazine-layout">
      {/* Hero Section - Magazine style split */}
      <div className="mag-hero">
        <div className="mag-hero-main">
          <Suspense fallback={<Loading />}>
            <Slick data={dataBanner} />
          </Suspense>
        </div>
        <div className="mag-hero-sidebar">
          <div className="mag-hero-article">
            <Event />
          </div>
          {settings?.features?.miniGames?.enabled && (
            <div className="mag-hero-promo" onClick={() => navigate("/mini-games")}>
              <span className="mag-promo-badge">🎮 GAME</span>
              <p>Chơi game nhận thưởng</p>
            </div>
          )}
        </div>
      </div>

      {/* Trending Strip */}
      <div className="mag-trending-strip">
        <span className="mag-trending-label">🔥 Xu hướng</span>
        <div className="mag-trending-items">
          <RecommendationSlider title="" type="trending" limit={8} />
        </div>
      </div>

      {/* Category */}
      <div className="mag-category">
        {category && <Category />}
      </div>

      {/* Content Grid - Articles + Products */}
      <div className="mag-content-grid">
        <div className="mag-content-main">
          <h2 className="mag-section-title">Sản phẩm theo danh mục</h2>
          {category?.map((el) => {
            const filteredData = data?.filter((item) => item?.category.name === el?.name);
            if (!filteredData || filteredData.length === 0) return null;
            if (filteredData.length <= 4) {
              return <Product key={el._id} category={el} data={filteredData} />;
            }
            return (
              <div key={el._id} className="mag-product-block">
                <SlickProduct data={filteredData} category={el} slidesToShow={4} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="mag-recommendations">
        <RecommendationSlider title="💡 Gợi ý cho bạn" type="forYou" limit={12} />
      </div>

      {/* Blog/News Section */}
      <div className="mag-blog">
        <h2 className="mag-section-title">📰 Tin tức & Đánh giá</h2>
        <Suspense fallback={<Loading />}>
          <Blog />
        </Suspense>
      </div>

      {/* Policy */}
      <div className="mag-policy">
        <div className="mag-policy-item">
          <FiCheckCircle size={22} />
          <span>Chính hãng 100%</span>
        </div>
        <div className="mag-policy-item">
          <LuTruck size={22} />
          <span>Giao hàng toàn quốc</span>
        </div>
        <div className="mag-policy-item">
          <IoShieldOutline size={22} />
          <span>Bảo hành 12 tháng</span>
        </div>
        <div className="mag-policy-item">
          <FiRefreshCw size={22} />
          <span>Đổi trả dễ dàng</span>
        </div>
      </div>
    </div>
  );
}

export default memo(MagazineLayout);
