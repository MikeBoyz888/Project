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
import { ScrollReveal } from "../../../hooks/useScrollReveal";
const Blog = lazy(() => import("../../../componets/blog/Blog"));
const Slick = lazy(() => import("../../../componets/Slick/SlickBaner"));

function DefaultLayout({ dataBanner, data, category, settings, navigate }) {
  return (
    <>
      <div className="container--banner">
        <Suspense fallback={<Loading />}>
          <Slick data={dataBanner} />
        </Suspense>
      </div>

      <ScrollReveal animation="fadeUp" delay={100}>
        <div className="container--event">
          <Event />
        </div>
      </ScrollReveal>

      {settings?.features?.miniGames?.enabled && (
        <ScrollReveal animation="slideUp" delay={100}>
          <div className="container--minigames-banner">
            <div className="minigames-promo" onClick={() => navigate("/mini-games")}>
              <div className="minigames-promo-content">
                <div className="minigames-promo-icon"></div>
                <div className="minigames-promo-text">
                  <h2>Mini Games</h2>
                  <p>Chơi game - Nhận điểm thưởng mỗi ngày!</p>
                </div>
              </div>
              <button className="minigames-promo-btn">Chơi ngay →</button>
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal animation="fadeUp" delay={150}>
        <div className="container--category">{category && <Category />}</div>
      </ScrollReveal>

      <div className="container--product">
        <div className="content">
          <div className="container--product--item">
            {category?.map((el, index) => {
              const filteredData = data?.filter((item) => item?.category.name === el?.name);
              if (filteredData?.length > 0 && filteredData?.length <= 4) {
                return (
                  <ScrollReveal
                    key={el._id}
                    animation={index % 2 === 0 ? "fadeLeft" : "fadeRight"}
                    delay={index * 80}
                  >
                    <Product category={el} data={filteredData} />
                  </ScrollReveal>
                );
              } else if (filteredData?.length >= 5)
                return (
                  <ScrollReveal
                    key={el._id}
                    animation={index % 2 === 0 ? "fadeLeft" : "fadeRight"}
                    delay={index * 80}
                  >
                    <div>
                      <SlickProduct data={filteredData} category={el} slidesToShow={4} />
                    </div>
                  </ScrollReveal>
                );
            })}
          </div>
        </div>
      </div>

      <ScrollReveal animation="zoomIn" delay={100}>
        <div className="container--recommendation-for-you">
          <RecommendationSlider title="Dành cho bạn" type="forYou" limit={12} />
        </div>
      </ScrollReveal>

      <ScrollReveal animation="zoomIn" delay={100}>
        <div className="container--recommendation-trending">
          <RecommendationSlider title="Sản phẩm nổi bật" type="trending" limit={12} />
        </div>
      </ScrollReveal>

      <ScrollReveal animation="fadeUp" delay={100}>
        <div className="container--blog">
          <Suspense fallback={<Loading />}>
            <Blog />
          </Suspense>
        </div>
      </ScrollReveal>

      {settings?.introSection?.showVideo !== false && (
        <ScrollReveal animation="flipUp" delay={100}>
          <div className="container--video">
            <video autoPlay muted loop>
              <source src={settings?.introSection?.videoUrl || intro} type="video/mp4" />
            </video>
          </div>
        </ScrollReveal>
      )}

      {settings?.introSection?.enabled !== false && (
        <ScrollReveal animation="fadeUp" delay={200} duration={800}>
          <div className="container--des">
            <div className="container--des--name">
              {(settings?.introSection?.title || settings?.websiteName || "TopPhone").split("").map((char, idx) => (
                <p key={idx} style={{ color: (settings?.introSection?.titleColors || [])[idx] || "#ffffff" }}>
                  {char}
                </p>
              ))}
            </div>
            <div className="container--des--text">
              <p>
                {settings?.introSection?.description ||
                  "Tại TopPhone, khách hàng yêu mến hệ sinh thái Apple sẽ tìm thấy đầy đủ và đa dạng nhất các sản phẩm như iPhone, iPad, Apple Watch, MacBook và các phụ kiện Apple... với không gian mua sắm đẳng cấp, hiện đại."}
              </p>
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal animation="slideUp" delay={100}>
        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <div className="content">
            <div className="container--policy">
              <span>
                <FiCheckCircle size={32} />
                <p>Mẫu mã đa dạng, chính hãng</p>
              </span>
              <span>
                <LuTruck size={32} />
                <p>Giao hàng toàn quốc</p>
              </span>
              <span>
                <IoShieldOutline size={32} />
                <p>Bảo hành có cam kết tới 12 tháng</p>
              </span>
              <span>
                <FiRefreshCw size={32} />
                <p>Có thể đổi trả tại</p>
              </span>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </>
  );
}

export default memo(DefaultLayout);
