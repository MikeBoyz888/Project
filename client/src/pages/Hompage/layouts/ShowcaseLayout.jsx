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
import intro from "../../../styles/videos/intro.mp4";
import "./ShowcaseLayout.scss";
const Blog = lazy(() => import("../../../componets/blog/Blog"));
const Slick = lazy(() => import("../../../componets/Slick/SlickBaner"));

function ShowcaseLayout({ dataBanner, data, category, settings, navigate }) {
  return (
    <div className="showcase-layout">
      {/* Hero with gradient overlay */}
      <div className="show-hero">
        <div className="show-hero-banner">
          <Suspense fallback={<Loading />}>
            <Slick data={dataBanner} />
          </Suspense>
        </div>
        <div className="show-hero-overlay">
          <h1 className="show-hero-title">Khám phá sản phẩm</h1>
          <p className="show-hero-subtitle">Công nghệ đỉnh cao, thiết kế tinh tế</p>
          {settings?.features?.miniGames?.enabled && (
            <button className="show-hero-cta" onClick={() => navigate("/mini-games")}>
              🎮 Chơi game nhận thưởng
            </button>
          )}
        </div>
      </div>

      {/* Event */}
      <div className="show-event">
        <Event />
      </div>

      {/* Glass Featured Products */}
      <div className="show-featured">
        <h2 className="show-section-title">
          <span className="show-title-glow">⭐</span> Sản phẩm nổi bật
        </h2>
        <div className="show-featured-grid">
          {category?.slice(0, 3).map((el) => {
            const filteredData = data?.filter((item) => item?.category.name === el?.name);
            if (!filteredData || filteredData.length === 0) return null;
            return (
              <div key={el._id} className="show-glass-card">
                <div className="show-glass-header">
                  <h3>{el?.name}</h3>
                </div>
                <Product category={el} data={filteredData.slice(0, 2)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className="show-category">{category && <Category />}</div>

      {/* All Products */}
      <div className="show-products">
        <h2 className="show-section-title">Bộ sưu tập</h2>
        {category?.map((el) => {
          const filteredData = data?.filter((item) => item?.category.name === el?.name);
          if (!filteredData || filteredData.length === 0) return null;
          if (filteredData.length <= 4) {
            return <Product key={el._id} category={el} data={filteredData} />;
          }
          return (
            <div key={el._id} className="show-product-slider">
              <SlickProduct data={filteredData} category={el} slidesToShow={4} />
            </div>
          );
        })}
      </div>

      {/* Recommendation */}
      <div className="show-recommendation">
        <RecommendationSlider title="Dành cho bạn" type="forYou" limit={12} />
      </div>
      <div className="show-recommendation">
        <RecommendationSlider title="Đang thịnh hành" type="trending" limit={12} />
      </div>

      {/* Video Showcase */}
      <div className="show-video">
        <video autoPlay muted loop>
          <source src={intro} type="video/mp4" />
        </video>
      </div>

      {/* Blog */}
      <div className="show-blog">
        <Suspense fallback={<Loading />}>
          <Blog />
        </Suspense>
      </div>

      {/* Policy */}
      <div className="show-policy">
        <div className="show-policy-item">
          <div className="show-policy-icon"><FiCheckCircle size={28} /></div>
          <span>Chính hãng 100%</span>
        </div>
        <div className="show-policy-item">
          <div className="show-policy-icon"><LuTruck size={28} /></div>
          <span>Free ship toàn quốc</span>
        </div>
        <div className="show-policy-item">
          <div className="show-policy-icon"><IoShieldOutline size={28} /></div>
          <span>Bảo hành 12 tháng</span>
        </div>
        <div className="show-policy-item">
          <div className="show-policy-icon"><FiRefreshCw size={28} /></div>
          <span>Đổi trả 30 ngày</span>
        </div>
      </div>
    </div>
  );
}

export default memo(ShowcaseLayout);
