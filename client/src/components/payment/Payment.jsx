"use client";
import React, { memo, useEffect, useState } from "react";
import "./Payment.scss";
import { useSelector } from "react-redux";
import { formatNumber } from "../../helper/format";
import withBase from "../../hocs/withBase";
import { clearCart, decreate, getCartUser, increate } from "../../redux/slice/cartSlice";
import Swal from "sweetalert2";
import { createOrder } from "../../api/order";
import { toast } from "react-toastify";
import { removeCart, updateUser } from "../../api/user";
import { getUser } from "../../redux/slice/userSlice";
import { usePathname, useSearchParams } from "next/navigation";
import { createOrderVNpay, returnPayment } from "../../api/vnpay";
import { validatePromoCode, getUserPromoCodes } from "../../api/reward";
import { useSettings } from "../../contexts/SettingsContext";

function Payment({ dispatch, navigate }) {
  const { settings } = useSettings();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ? `?${searchParams.toString()}` : "";
  const { data } = useSelector((state) => state.car);
  const { user } = useSelector((state) => state.user);
  const [choosePayment, setChoosePayment] = useState("cod");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [userPromoCodes, setUserPromoCodes] = useState([]);
  const [ordering, setOrdering] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || ""
  });

  useEffect(() => {
    if (user) {
      setUserInfo({
        name: user?.name || "",
        phone: user?.phone || "",
        address: user?.address || ""
      });
    }
  }, [user]);
  const handleDereate = (data) => {
    dispatch(decreate(data));
  };
  const handleIncreate = (data) => {
    dispatch(increate(data));
  };
  const handleDeleteCard = async (data) => {
    try {
      const res = await removeCart(user._id, { _id: data._id });
      dispatch(getCartUser(res?.user.cart));
    } catch (e) {}
  };
  const getItemPrice = (el) => {
    const currentVariant = el?.product?.color?.find(c => c.color === el.color);
    const basePrice = (currentVariant?.price !== null && currentVariant?.price !== undefined) ? currentVariant.price : el?.product?.price;
    return basePrice ? basePrice - (basePrice * (el?.product?.discount || 0)) / 100 : 0;
  };
  const totalPrice = data?.reduce((acc, cur) => acc + getItemPrice(cur) * cur?.quantity, 0);
  const discountAmount = appliedPromo?.discountAmount || 0;
  const finalPrice = appliedPromo ? appliedPromo.finalPrice : totalPrice;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }

    setPromoLoading(true);
    try {
      const res = await validatePromoCode(promoCode, totalPrice);
      if (res.success) {
        setAppliedPromo(res.data);
        toast.success("Áp dụng mã thành công!");
      } else {
        toast.error(res.message || "Mã không hợp lệ");
      }
    } catch (err) {
      toast.error("Có lỗi xảy ra");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode("");
    toast.info("Đã gỡ mã giảm giá");
  };

  const fetchUserPromoCodes = async () => {
    try {
      const result = await getUserPromoCodes();
      if (result.success) {
        setUserPromoCodes(result.data || []);
      }
    } catch (err) {
      console.error("Lỗi tải mã giảm giá:", err);
    }
  };

  const handleSelectPromoCode = (code) => {
    setPromoCode(code);
  };

  const handleOrder = async () => {
    if (!user) {
      Swal.fire({
        title: "Bạn phải đăng nhập trước khi thanh toán",
        showCancelButton: true,
        confirmButtonText: "Đăng nhập",
      }).then(async (result) => {
        if (result.isConfirmed) {
          navigate("/auth");
        }
      });
    } else if (!userInfo?.name || !userInfo?.phone || !userInfo?.address) {
      Swal.fire({
        title: "Vui lòng nhập đầy đủ thông tin giao hàng",
        icon: "warning",
      });
    } else {
      const valuePayment = sessionStorage.getItem("payments");
      const dataSend = {
        user: { ...user, ...userInfo },
        products: data?.map((el) => ({
          product: el?.product?._id,
          quantity: el?.quantity,
          color: el?.color,
        })),
        totalPrice: totalPrice,
        finalPrice: finalPrice,
        discountAmount: discountAmount,
        promoCode: appliedPromo?.code || null,
        payments: valuePayment || choosePayment,
      };

      setOrdering(true);
      try {
        const updateRes = await updateUser(user._id, userInfo);
        if (updateRes?.success) {
           dispatch(getUser(updateRes.user));
        }
        if (choosePayment === "online") {
          const data = {
            amount: finalPrice,
          };
          const res = await createOrderVNpay(data);
          if (res.success) {
            window.location.href = res.paymentUrl;
          }
        } else {
          const res = await createOrder(dataSend);
          if (res?.success) {
            toast.success("Đặt hàng thành công");
            navigate("/");
            sessionStorage.removeItem("payments");
            dispatch(clearCart());
          }
        }
      } catch (e) {
        console.log(e);
        toast.error("Có lỗi xảy ra, vui lòng thử lại");
      } finally {
        setOrdering(false);
      }
    }
  };
  const handleEdit = () => {
    sessionStorage.setItem("urlPayment", pathname);
    navigate("/tai-khoan");
  };
  const handleChoosePayment = (e) => {
    setChoosePayment(e.target.value);
    sessionStorage.setItem("payments", e.target.value);
  };
  const fetchReturn = async () => {
    try {
      const res = await returnPayment(search);
      if (res?.RspCode === "00") {
        handleOrder();
      }
    } catch (e) {
      console.log(e);
    }
  };
  useEffect(() => {
    if (search) {
      fetchReturn();
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserPromoCodes();
    }
  }, [user]);

  return (
    <div className="payment">
      <div className="payment-container">
        <div className="payment-header">
          <button className="payment-header__back" onClick={() => window.history.back()}>
            ← Quay lại
          </button>
          <h1 className="payment-header__title">Giỏ hàng của bạn</h1>
        </div>

        <div className="payment-content">
          <div className="payment-items">
            {data?.length > 0 ? (
              data?.map((el) => (
                <div key={el?._id} className="payment-item">
                  <div className="payment-item__image">
                    <img src={el?.product?.image?.[0]?.url?.startsWith('/') ? `${process.env.NEXT_PUBLIC_SOCKET_URL}${el.product.image[0].url}` : el?.product?.image?.[0]?.url} alt={el?.product?.name} />
                  </div>
                  <div className="payment-item__info">
                    <h3 className="payment-item__name">{el?.product?.name}</h3>
                    {el?.color !== "Mặc định" && <p className="payment-item__color">Phân loại: {el?.color}</p>}
                    <p className="payment-item__price">{formatNumber(getItemPrice(el))}</p>
                  </div>
                  <div className="payment-item__quantity">
                    <button 
                      className="payment-item__btn-qty" 
                      disabled={el.quantity <= 1} 
                      onClick={() => handleDereate(el)}
                    >
                      −
                    </button>
                    <input type="text" readOnly value={el?.quantity} />
                    <button 
                      className="payment-item__btn-qty" 
                      disabled={el.quantity >= el.totalquantity} 
                      onClick={() => handleIncreate(el)}
                    >
                      +
                    </button>
                  </div>
                  <button 
                    className="payment-item__delete" 
                    onClick={() => handleDeleteCard(el)}
                  >
                    ✕
                  </button>
                </div>
              ))
            ) : (
              <div className="payment-empty">
                <p>Giỏ hàng của bạn đang trống</p>
              </div>
            )}
          </div>

          <div className="payment-sidebar">
            <div className="payment-user">
              <h2 className="payment-user__title">Thông tin giao hàng</h2>
              <div className="payment-user__field">
                <label>Tên khách hàng</label>
                <input type="text" value={userInfo?.name} onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })} />
              </div>
              <div className="payment-user__field">
                <label>Số điện thoại</label>
                <input type="text" value={userInfo?.phone} onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })} />
              </div>
              <div className="payment-user__field">
                <label>Địa chỉ</label>
                <input type="text" value={userInfo?.address} onChange={(e) => setUserInfo({ ...userInfo, address: e.target.value })} />
              </div>
            </div>

            <div className="payment-method">
              <h2 className="payment-method__title">Phương thức thanh toán</h2>
              <select className="payment-method__select" defaultValue="cod" onChange={handleChoosePayment}>
                <option value="cod">Thanh toán khi nhận hàng</option>
                <option value="online">Ví VNPay</option>
              </select>
            </div>

            {settings?.features?.promoCode?.enabled !== false && (
              <div className="payment-promo">
                <h2 className="payment-promo__title">Mã giảm giá</h2>
                {!appliedPromo ? (
                  <>
                    {userPromoCodes?.length > 0 && (
                      <div className="payment-promo__list">
                        <p className="payment-promo__list-label">Mã của bạn:</p>
                        <div className="payment-promo__list-items">
                          {userPromoCodes.map((promo) => (
                            <button
                              key={promo.code}
                              className="payment-promo__list-item"
                              onClick={() => handleSelectPromoCode(promo.code)}
                            >
                              <span className="payment-promo__list-code">{promo.code}</span>
                              <span className="payment-promo__list-value">
                                {promo.discountType === "percentage"
                                  ? `Giảm ${promo.discountValue}%`
                                  : <>Giảm {Number(promo.discountValue || 0).toLocaleString('vi-VN')}đ</>}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="payment-promo__input-group">
                      <input
                        type="text"
                        className="payment-promo__input"
                        placeholder="Nhập mã giảm giá"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      />
                      <button
                        className="payment-promo__btn"
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoCode.trim()}
                      >
                        {promoLoading ? "Đang kiểm tra..." : "Áp dụng"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="payment-promo__applied">
                    <div className="payment-promo__info">
                      <span className="payment-promo__code">{appliedPromo.code}</span>
                      <span className="payment-promo__discount">
                        -{formatNumber(appliedPromo.discountAmount)}
                      </span>
                    </div>
                    <button
                      className="payment-promo__remove"
                      onClick={handleRemovePromo}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="payment-summary">
              <div className="payment-summary__item">
                <span>Tạm tính:</span>
                <span>{formatNumber(totalPrice || 0)}</span>
              </div>
              {appliedPromo && (
                <div className="payment-summary__item payment-summary__discount">
                  <span>Giảm giá:</span>
                  <span>-{formatNumber(discountAmount)}</span>
                </div>
              )}
              <div className="payment-summary__item payment-summary__total">
                <span>Tổng tiền:</span>
                <span className="payment-summary__amount">{formatNumber(finalPrice || 0)}</span>
              </div>
              <button 
                className="payment-summary__btn" 
                disabled={data?.length === 0 || ordering} 
                onClick={handleOrder}
              >
                {ordering ? "Đang xử lý..." : "Đặt hàng"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withBase(memo(Payment));
