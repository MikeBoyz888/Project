import React, { useEffect, useState } from "react";
import "./Order.scss";
import { cancleOrderUser, getOrderUser } from "../../api/order";
import { useSelector } from "react-redux";
import { formatNumber } from "../../helper/format";
import { toast } from "react-toastify";
function Order() {
  const { user } = useSelector((state) => state.user);
  const [dataOrder, setDataOrder] = useState([]);
  const fetchDataOrder = async () => {
    try {
      const res = await getOrderUser(user._id);
      if (res.success) {
        setDataOrder(res.response);
      }
    } catch (e) {
      console.log(e);
    }
  };
  const handleCancleOrder = async (data) => {
    try {
      const res = await cancleOrderUser(data._id);
      if (res.success) {
        toast.success("Hủy đơn hàng thành công");
        fetchDataOrder();
      }
    } catch (error) {
      console.error("Error occurred while canceling order:", error);
    }
  };

  useEffect(() => {
    fetchDataOrder();
  }, [user]);
  return (
    <div className="order">
      <div className="content">
        {dataOrder?.map((el) => {
          return (
            <div className="order--list">
              <div className="order--list--left">
                {el?.products.map((item) => {
                  return (
                    <div className="order--list--left--box">
                      <img src={item?.product?.image?.[0]?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${item.product.image[0].url}` : item?.product?.image?.[0]?.url} alt="" />
                      {item.color !== "Mặc định" && <p>Phân loại: {item.color}</p>}
                      <h4>Số lượng: {item.quantity}</h4>
                    </div>
                  );
                })}
              </div>
              <div className="order--list--payment">
                <h4>Thanh toán: </h4>
                {el?.payments === "cod" && el?.status !== "Đã giao" ? <p>Chưa thanh toán</p> : <p>Đã thanh toán</p>}
              </div>
              <div className="order--list--center">
                <div className="order--list--center--box">
                  <div>
                    {el?.discountAmount > 0 && (
                      <p style={{ marginBottom: "4px", fontSize: "12px", color: "#bbb" }}>
                        <strike>{formatNumber(el?.totalPrice)}</strike>
                      </p>
                    )}
                    <h4>{formatNumber(el?.finalPrice || el?.totalPrice)}</h4>
                    {el?.promoCode && (
                      <p style={{ marginTop: "4px", fontSize: "12px", color: "#28a745" }}>
                        Mã: {el?.promoCode}
                      </p>
                    )}
                  </div>
                  <p>{el?.status}</p>
                </div>
                {el?.status === "Chờ xử lý" && el?.payments !== "online" && (
                  <div style={{ marginLeft: "4px" }}>
                    <button onClick={() => handleCancleOrder(el)} className="btn">
                      Hủy
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Order;
