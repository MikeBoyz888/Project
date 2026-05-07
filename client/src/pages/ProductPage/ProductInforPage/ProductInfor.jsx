import React, { memo, useEffect, useState, useRef } from "react";
import "./ProductInfor.scss";
import { useLocation, useParams } from "react-router-dom";
import { createReview, getProductId } from "../../../api/product";
import { createContact } from "../../../api/contact";
import { formatNumber } from "../../../helper/format";
import withBase from "../../../hocs/withBase.js";
import { getCartUser } from "../../../redux/slice/cartSlice.js";
import { useSelector } from "react-redux";
import CardProductCbn from "../../../componets/card/cardProduct/CardProductCbn.jsx";
import { addCart } from "../../../api/user.js";
import { toast } from "react-toastify";
import Rating from "../../../componets/ratting/Rating.jsx";
import WishlistButton from "../../../componets/wishlist/WishlistButton.jsx";
import { trackProductView } from "../../../api/recommendation.js";
import "moment/locale/vi";
import ModalCpn from "../../../componets/common/Modal/ModalCpn.jsx";
import { IoMdClose } from "react-icons/io";
import { IoStar } from "react-icons/io5";
import { IoStarOutline } from "react-icons/io5";
import { colors } from "../../../static/Admin.js";
import Swal from "sweetalert2";
import socketIOClient from "socket.io-client";
import ProductInforSkeleton from "../../../componets/skeleton/ProductInforSkeleton.jsx";
import { useSettings } from "../../../contexts/SettingsContext";
const moment = require("moment");
function ProductInfor({ dispatch, navigate }) {
  const { settings } = useSettings();
  const { slug } = useParams();
  const { pathname } = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(null);
  const [activequanity, setActiveQuanity] = useState(null);
  const { data: listData } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.user);
  const [limitComment, setLimitComment] = useState(4);
  const [isComent, setIsCommet] = useState(false);
  const [idProduct, setIdProduct] = useState(null);
  const [dataComent, setDataComent] = useState({
    rating: 0,
    comment: "",
  });
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactInfo, setContactInfo] = useState({ name: "", phone: "", message: "" });
  const viewStartTimeRef = useRef(Date.now());
  const socketRef = useRef(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getProductId(slug);
      if (res.success) {
        setData(res?.product);
      }
    } catch (err) {
      console.log(err.reponse);
    } finally {
      setLoading(false);
    }
  };

  const currentVariant = activequanity || data?.color?.[0];
  const basePrice = (currentVariant?.price !== null && currentVariant?.price !== undefined) ? currentVariant.price : data?.price;
  let price = basePrice ? basePrice - (basePrice * (data?.discount || 0)) / 100 : 0;
  const handleSeleteColor = (item) => {
    setActiveQuanity(item);
  };
  const handleAddToCart = async () => {
    try {
      if (!user) {
        Swal.fire({
          title: "Bạn phải đăng nhập trước khi thêm sản phẩm vào giỏ hàng",
          showCancelButton: true,
          confirmButtonText: "Đăng nhập",
        }).then(async (result) => {
          if (result.isConfirmed) {
            sessionStorage.setItem("url", pathname);
            navigate("/auth");
          }
        });
        return;
      }
      if (!data) return;

      const selectedColor = activequanity || data?.color[0];
      if (!selectedColor) {
        toast.warning("Sản phẩm không có sẵn");
        return;
      }

      const dataFm = {
        idProduct: data?._id,
        color: selectedColor?.color,
      };
      const res = await addCart(user._id, dataFm);
      if (res?.user?.cart) {
        dispatch(getCartUser(res.user.cart));
        toast.success("Thêm vào giỏ hàng thành công");
      }
    } catch (err) {
      toast.warning(err?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };

  const handleBuyNow = async () => {
    try {
      if (!user) {
        Swal.fire({
          title: "Bạn phải đăng nhập trước khi mua hàng",
          showCancelButton: true,
          confirmButtonText: "Đăng nhập",
        }).then(async (result) => {
          if (result.isConfirmed) {
            sessionStorage.setItem("url", pathname);
            navigate("/auth");
          }
        });
        return;
      }
      if (!data) return;

      const selectedColor = activequanity || data?.color[0];
      if (!selectedColor) {
        toast.warning("Sản phẩm không có sẵn");
        return;
      }

      const dataFm = {
        idProduct: data?._id,
        color: selectedColor?.color,
      };
      const res = await addCart(user._id, dataFm);
      if (res?.user?.cart) {
        dispatch(getCartUser(res.user.cart));
        navigate("/thanh-toan");
      }
    } catch (err) {
      toast.warning(err?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };
  const listSuggest = listData?.filter((el) => el?.category?._id == data?.category?._id)?.filter((el) => el?.slug !== slug) || [];

  const handleSeeMore = () => {
    setLimitComment(data?.reviews?.length);
  };
  const handleStarClick = (starValue) => {
    setDataComent({ ...dataComent, rating: starValue });
  };
  const handleComment = async () => {
    try {
      if (!user) {
        Swal.fire({
          title: "Bạn phải đăng nhập trước khi đánh giá",
          showCancelButton: true,
          confirmButtonText: "Đăng nhập",
        }).then(async (result) => {
          if (result.isConfirmed) {
            sessionStorage.setItem("url", pathname);
            navigate("/auth");
          }
        });
      }
      const res = await createReview(data?._id, dataComent);

      if (res?.success) {
        setIsCommet(false);
        fetchData();
      }
    } catch (e) {
      setIsCommet(false);
      toast.warning(e?.response?.data?.message);
    }
  };
  useEffect(() => {
    const ENDPOINT = process.env.REACT_APP_SOCKET_URL;
    if (!socketRef.current) {
      socketRef.current = socketIOClient(ENDPOINT, {
        transports: ["websocket"],
        withCredentials: true,
      });
    }

    const socket = socketRef.current;

    socket.on("getproduct", (data) => {
      setIdProduct(data);
    });

    return () => {
      socket.off("getproduct");
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    fetchData();
    document.title = `${data?.name}`;
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    // Reset view start time when product changes
    viewStartTimeRef.current = Date.now();

    // Track view when leaving the page
    return () => {
      if (user && data?._id) {
        const viewDuration = Math.round((Date.now() - viewStartTimeRef.current) / 1000); // in seconds
        trackProductView(data._id, viewDuration).catch((err) => {
        });
      }
    };
  }, [slug, idProduct, user, data?._id]);
  return (
    <div className="">
      {loading ? (
        <ProductInforSkeleton />
      ) : (
        <div className="productInfor">
          <div className="content">
            <div className="productInfor--box">
              <div className="productInfor--box--left">
                <img src={activeImage || (data?.image?.[0]?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${data.image[0].url}` : data?.image?.[0]?.url)} alt="" />
                <div className="productInfor--box--left--listImg">
                  {data?.image?.slice(0, 3)?.map((item, index) => {
                    return (
                      <div
                        className="productInfor--box--left--listImg--card"
                        key={index}
                        onClick={() => {
                          setActiveImage(item?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${item.url}` : item?.url);
                        }}
                      >
                        <img key={item?._id} src={item?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${item.url}` : item?.url} alt="" />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="productInfor--box--right">
                <h1>{data?.name}</h1>
                <div className="productInfor--box--right--price">
                  {price <= 0 ? (
                    <p className="productInfor--box--right--price--sale">Giá: Liên hệ</p>
                  ) : (
                    <>
                      {data?.discount > 0 && (
                        <p className="productInfor--box--right--price--price">{formatNumber(parseFloat(basePrice))}</p>
                      )}
                      <p className="productInfor--box--right--price--sale">{formatNumber(price)}</p>
                    </>
                  )}
                </div>

                {/* Quà tặng kèm */}
                {data?.gifts && data.gifts.length > 0 && (
                  <div className="productInfor--box--right--gifts">
                    <div className="gifts-header">
                      <span>🎁</span>
                      <strong>Quà tặng kèm khi mua sản phẩm</strong>
                    </div>
                    <div className="gifts-list">
                      {data.gifts.map((gift, index) => (
                        <div key={index} className="gift-item">
                          <span className="gift-icon">✓</span>
                          <span className="gift-name">{gift.name}</span>
                          {gift.description && <span className="gift-desc">({gift.description})</span>}
                          {gift.value > 0 && <span className="gift-value">trị giá {formatNumber(gift.value)}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {<Rating star={Number(data?.ratings) || 5} size={20} />}

                {data?.color?.length === 1 && data?.color[0]?.color === "Mặc định" ? (
                  <div className="productInfor--box--right--color">
                    <span>
                      <p>Trạng thái:</p>
                      <p style={{ marginLeft: 8 }}>{(activequanity?.quantity ?? data?.color[0]?.quantity) > 0 ? "" : "Hết hàng (Cho phép Đặt hàng)"}</p>
                    </span>
                  </div>
                ) : (
                  <div className="productInfor--box--right--color">
                    <span>
                      <p>Phân loại: </p>
                      <p>{activequanity?.color || data?.color[0]?.color}</p>
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "10px" }}>
                      {data?.color.map((item) => {
                        const isColorName = colors.find((el) => el.name === item.color);
                        return (
                          <div
                            key={item?._id}
                            onClick={() => handleSeleteColor(item)}
                            style={{
                              padding: "8px 16px",
                              border: (activequanity?.color || data?.color[0]?.color) === item.color ? "2px solid var(--warning-color, #ff9921)" : "1px solid var(--border-color, #ccc)",
                              borderRadius: "4px",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              backgroundColor: (activequanity?.color || data?.color[0]?.color) === item.color ? "transparent" : "var(--card-background-color, transparent)",
                              transition: "all 0.2s"
                            }}
                          >
                            {isColorName && (
                              <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: isColorName.hex || item.color }}></div>
                            )}
                            <span style={{ fontSize: "14px", fontWeight: "500", color: (activequanity?.color || data?.color[0]?.color) === item.color ? "var(--warning-color, #ff9921)" : "var(--text-color, #fff)" }}>{item.color}</span>
                          </div>
                        );
                      })}
                    </div>
                    <span>
                      <p>Số lượng kho: </p>
                      <p>{activequanity?.quantity ?? data?.color[0]?.quantity}</p>
                    </span>
                  </div>
                )}

                <div className="productInfor--box--right--des">
                  <div dangerouslySetInnerHTML={{ __html: data?.des }} />
                </div>

                {data?.specifications && data.specifications.length > 0 && (
                  <div className="productInfor--box--right--specs" style={{ marginTop: "20px", marginBottom: "20px" }}>
                    <h3 style={{ marginBottom: "10px", fontSize: "16px", fontWeight: "600" }}>Thông số kỹ thuật</h3>
                    <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid var(--border-color, #ccc)", borderRadius: "8px", overflow: "hidden" }}>
                      <tbody>
                        {data.specifications.map((spec, index) => (
                          <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "var(--card-background-color, #2F3033)" : "transparent", borderBottom: "1px solid var(--border-color, #ccc)" }}>
                            <td style={{ padding: "10px 14px", width: "40%", fontWeight: "500", color: "var(--text-color, #fff)", borderRight: "1px solid var(--border-color, #ccc)" }}>{spec.name}</td>
                            <td style={{ padding: "10px 14px", width: "60%", color: "var(--text-color, #fff)" }}>{spec.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div style={{ backgroundColor: "transparent", display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }} className="btn">
                  {price <= 0 ? (
                    <button onClick={() => setIsContactModalOpen(true)}>
                      Liên hệ tư vấn
                    </button>
                  ) : (
                    <>
                      <button onClick={handleAddToCart}>
                        {(activequanity?.quantity ?? data?.color[0]?.quantity) <= 0 ? "Đặt trước vào giỏ" : "Thêm vào giỏ hàng"}
                      </button>
                      <button onClick={handleBuyNow}>
                        {(activequanity?.quantity ?? data?.color[0]?.quantity) <= 0 ? "Đặt trước ngay" : "Mua ngay"}
                      </button>
                    </>
                  )}
                  {settings?.header?.showWishlist !== false && (
                    <WishlistButton productId={data?._id} product={data} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {!loading && (
        <>
          {listSuggest && listSuggest.length > 0 && (
            <div className="suggest">
              <div className="content">
                <h2>Sản phẩm tương tự</h2>
                <div className="suggest--list">
                  {listSuggest?.map((el) => {
                    return <CardProductCbn key={el?._id} data={el} />;
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="comment">
            <div className="content--product">
              <div className="comment--box">
                <div className="comment--box--title">
                  <h3>Đánh giá trên {data?.name}</h3>
                </div>
                <div className="comment--box--star">
                  <div className="comment--box--star--title">
                    <h2>
                      {isFinite(data?.ratings)
                        ? Number.isInteger(data.ratings)
                          ? data.ratings
                          : Number(data.ratings.toFixed(2))
                        : 5}
                    </h2>

                    <Rating star={Number(data?.ratings) || 5} size={20} />
                    <p>Có {data?.reviews?.length} đánh giá</p>
                  </div>
                </div>
                {data?.reviews?.length > 0 && (
                  <div className="comment--box--list">
                    {data?.reviews?.slice(0, limitComment)?.map((item) => {
                      return (
                        <div key={item?._id} className="comment--box--list--box">
                          <h3>{item?.user?.name}</h3>
                          <Rating star={item?.rating} />
                          <p>{item?.comment}</p>
                          <p>{moment(item?.createAt).fromNow()}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="comment--box--bottom">
                  <button
                    className="comment--box--bottom--left"
                    disabled={limitComment >= data?.reviews?.length}
                    onClick={handleSeeMore}
                  >
                    Tải thêm
                  </button>
                  <button className="comment--box--bottom--right" onClick={() => setIsCommet(true)}>
                    Viết đánh giá
                  </button>
                </div>
              </div>
            </div>
            <ModalCpn isOpen={isComent}>
              <div className="Modal">
                <div className="Modal--title">
                  <h3>Đánh giá sản phẩm</h3>
                  <div className="Modal--title--button" onClick={() => setIsCommet(false)}>
                    <IoMdClose size={24} />
                  </div>
                </div>
                <div className="Modal--content">
                  <div className="Modal--content--star">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <span key={starValue} onClick={() => handleStarClick(starValue)} style={{ cursor: "pointer" }}>
                        {starValue <= dataComent?.rating ? (
                          <IoStar style={{ paddingRight: "8px" }} color="#FF9921" size={30} />
                        ) : (
                          <IoStarOutline style={{ paddingRight: "8px" }} size={30} />
                        )}
                      </span>
                    ))}
                  </div>
                  <textarea
                    className="Modal--content--input"
                    placeholder="Mời bạn chia sẻ thêm cảm nhận..."
                    rows={8}
                    onChange={(e) => setDataComent({ ...dataComent, comment: e.target.value })}
                  />
                </div>
                <button
                  disabled={!dataComent.comment || dataComent.rating === 0}
                  onClick={handleComment}
                  className="Modal--submit"
                >
                  Gửi đánh giá
                </button>
              </div>
            </ModalCpn>
            <ModalCpn isOpen={isContactModalOpen}>
              <div className="Modal">
                <div className="Modal--title">
                  <h3>Liên hệ tư vấn</h3>
                  <div className="Modal--title--button" onClick={() => setIsContactModalOpen(false)}>
                    <IoMdClose size={24} />
                  </div>
                </div>
                <div className="Modal--content">
                  <input
                    type="text"
                    className="Modal--content--input"
                    placeholder="Họ và tên của bạn *"
                    style={{ marginBottom: "16px" }}
                    value={contactInfo.name}
                    onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                  />
                  <input
                    type="text"
                    className="Modal--content--input"
                    placeholder="Số điện thoại liên hệ *"
                    style={{ marginBottom: "16px" }}
                    value={contactInfo.phone}
                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                  />
                  <textarea
                    className="Modal--content--input"
                    placeholder="Bạn cần tư vấn thêm về sản phẩm này..."
                    rows={4}
                    value={contactInfo.message}
                    onChange={(e) => setContactInfo({ ...contactInfo, message: e.target.value })}
                  />
                </div>
                <button
                  onClick={async () => {
                    if (!contactInfo.name || !contactInfo.phone) return toast.warning("Vui lòng nhập Tên và Số điện thoại!");
                    try {
                      await createContact({
                        name: contactInfo.name,
                        phone: contactInfo.phone,
                        message: contactInfo.message,
                        productId: data?._id,
                        productName: data?.name,
                      });
                      toast.success("Thông tin đã được gửi. Chúng tôi sẽ liên hệ lại sớm nhất!");
                      setIsContactModalOpen(false);
                      setContactInfo({ name: "", phone: "", message: "" });
                    } catch (err) {
                      toast.error("Gửi liên hệ thất bại. Vui lòng thử lại!");
                    }
                  }}
                  className="Modal--submit"
                >
                  Gửi yêu cầu
                </button>
              </div>
            </ModalCpn>
          </div>
        </>
      )}
    </div>
  );
}

export default withBase(memo(ProductInfor));
