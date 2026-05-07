import React, { memo, lazy, Suspense } from "react";
import Category from "../../../componets/category/Category";
import Product from "../../../componets/product/Product";
import Loading from "../../../componets/Loading/Loading";
import SlickProduct from "../../../componets/Slick/SlickProduct";
import RecommendationSlider from "../../../componets/recommendation/RecommendationSlider";
import { FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { LuTruck } from "react-icons/lu";
import { IoShieldOutline } from "react-icons/io5";
import "./MinimalLayout.scss";
const Blog = lazy(() => import("../../../componets/blog/Blog"));
const Slick = lazy(() => import("../../../componets/Slick/SlickBaner"));

function MinimalLayout({ dataBanner, data, category, settings, navigate }) {
  // Get first 2 trending categories
  const featuredCategories = category?.slice(0, 2) || [];
  
  return (
    <div className="minimal-layout">
      {/* Clean Hero Banner */}
      <div className="minimal-hero">
        <Suspense fallback={<Loading />}>
          <Slick data={dataBanner} />
        </Suspense>
      </div>

      {/* Minimal separator */}
      <div className="minimal-divider" />

      {/* Featured Products - 2 large cards */}
      <div className="minimal-featured">
        <h2 className="minimal-section-title">Sản phẩm nổi bật</h2>
        <div className="minimal-featured-grid">
          {featuredCategories.map((el) => {
            const filteredData = data?.filter((item) => item?.category.name === el?.name);
            if (!filteredData || filteredData.length === 0) return null;
            return (
              <div key={el._id} className="minimal-featured-card">
                <Product category={el} data={filteredData.slice(0, 2)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className="minimal-category">
        {category && <Category />}
      </div>

      {/* Products Grid */}
      <div className="minimal-products">
        <h2 className="minimal-section-title">Tất cả sản phẩm</h2>
        <div className="minimal-products-inner">
          {category?.map((el) => {
            const filteredData = data?.filter((item) => item?.category.name === el?.name);
            if (!filteredData || filteredData.length === 0) return null;
            if (filteredData.length <= 4) {
              return <Product key={el._id} category={el} data={filteredData} />;
            }
            return (
              <div key={el._id}>
                <SlickProduct data={filteredData} category={el} slidesToShow={4} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="minimal-recommendations">
        <RecommendationSlider title="Gợi ý cho bạn" type="forYou" limit={12} />
      </div>

      {/* Blog */}
      <div className="minimal-blog">
        <Suspense fallback={<Loading />}>
          <Blog />
        </Suspense>
      </div>

      {/* Minimal Policy */}
      <div className="minimal-policy">
        <div className="minimal-policy-item">
          <FiCheckCircle size={24} />
          <span>Chính hãng</span>
        </div>
        <div className="minimal-policy-item">
          <LuTruck size={24} />
          <span>Giao hàng toàn quốc</span>
        </div>
        <div className="minimal-policy-item">
          <IoShieldOutline size={24} />
          <span>Bảo hành 12 tháng</span>
        </div>
        <div className="minimal-policy-item">
          <FiRefreshCw size={24} />
          <span>Đổi trả dễ dàng</span>
        </div>
      </div>
    </div>
  );
}

export default memo(MinimalLayout);
