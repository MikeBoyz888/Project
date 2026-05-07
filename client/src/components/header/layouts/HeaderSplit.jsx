import React, { useEffect, useRef, useState } from "react";
import { RiSearchLine } from "react-icons/ri";
import { IoBagOutline } from "react-icons/io5";
import { FaRegUser } from "react-icons/fa";
import Input from "../../common/inputComponet/Input";
import { MdClose } from "react-icons/md";
import Screen from "../../screenOverlay/Screen";
import Cookies from "js-cookie";
import { getProductSearch } from "../../../api/product";
import { formatNumber } from "../../../helper/format";
import { getUser } from "../../../redux/slice/userSlice";
import WishlistIcon from "../../wishlist/WishlistIcon";
import Logo from "../../../styles/image/Logo.png";
import { isAdmin } from "../../../helper/roleHelper";

function HeaderSplit({
  navigate,
  dispatch,
  settings,
  user,
  cart,
  categories,
  activeHeader
}) {
  const [active, setActive] = useState(-1);
  const [showSearch, setShowSearch] = useState(false);
  const [showInFor, setShowInFor] = useState(false);
  const [valueSearch, setValueSearch] = useState("");
  const [listSearch, setListSearch] = useState([]);
  const refSearch = useRef(null);
  const userMenuRef = useRef(null);

  const handleNavigate = (active, el) => {
    setActive(active);
    navigate(`/danh-muc/${el.slug}`);
    document.title = `${el?.name}`;
  };

  const handleNavigateBlog = () => {
    setActive(7);
    navigate("/tin-tuc");
    document.title = "Tin tức";
  };

  const handleStatusSearch = () => {
    setShowSearch(!showSearch);
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setValueSearch(value);
    if (refSearch.current !== null) {
      clearTimeout(refSearch.current);
    }
    refSearch.current = setTimeout(() => {
      if (valueSearch !== " ") {
        getDataSearch();
      }
    }, 500);
  };

  const getDataSearch = async () => {
    const res = await getProductSearch(valueSearch);
    if (res.success) {
      setListSearch(res?.products);
    }
  };

  const handleClickSearch = (item) => {
    navigate(`/san-pham/${item.slug || item._id}`);
    setValueSearch(" ");
    setListSearch([]);
    setShowSearch(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowInFor(false);
      }
    };

    if (showInFor) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showInFor]);

  return (
    <div className={`header header-split ${activeHeader && "activeHeader"}`}>
      <div className="content">
        <div className={`header--content ${showSearch && "none"}`}>
          <div className="header--content--left-section">
            <div className="header--content--logo" onClick={() => navigate("/")}>
              <div className="logo-text">
                {(settings?.websiteName || "TopPhone").split("").map((char, idx) => (
                  <p key={idx} style={{ color: ["red", "green", "blue", "pink", "purple"][idx % 5] }}>
                    {char}
                  </p>
                ))}
              </div>
              <div className="logo-image">
                <img src={settings?.websiteLogo || Logo?.src || Logo} alt="Logo" />
              </div>
            </div>
          </div>

          <div className="header--content--right-section">
            <div className="header--content--menu">
              <div
                className={`box ${active === -1 && "active"}`}
                onClick={() => {
                  setActive(-1);
                  navigate("/");
                  document.title = "Trang chủ";
                }}
              >
                <p className="item">Trang chủ</p>
              </div>

              {categories?.map((el, index) => (
                <div
                  key={el?._id}
                  className={`box ${index === active && "active"}`}
                  onClick={() => handleNavigate(index, el)}
                >
                  <p className="item">{el?.name}</p>
                </div>
              ))}

              <div
                className={`box ${active === 7 && "active"}`}
                onClick={handleNavigateBlog}
              >
                <p className="item">Tin Tức</p>
              </div>

              {settings?.features?.miniGames?.enabled && (
                <div
                  className={`box ${active === 8 && "active"}`}
                  onClick={() => {
                    setActive(8);
                    navigate("/mini-games");
                    document.title = "Mini Games";
                  }}
                >
                  <p className="item">Mini Games</p>
                </div>
              )}

              {settings?.features?.loyaltyProgram?.enabled && user && (
                <div
                  className={`box ${active === 9 && "active"}`}
                  onClick={() => {
                    setActive(9);
                    navigate("/doi-thuong");
                    document.title = "Đổi Thưởng";
                  }}
                >
                  <p className="item">Đổi Thưởng</p>
                </div>
              )}
            </div>

            <div className="header--content--actions">
              {settings?.header?.showSearchBar !== false && (
                <label onClick={handleStatusSearch}>
                  <RiSearchLine />
                </label>
              )}
              {settings?.header?.showWishlist !== false && (
                <WishlistIcon navigate={navigate} />
              )}
              <div className="header--content--right--card" onClick={() => navigate("/thanh-toan")}>
                <label>
                  <IoBagOutline />
                </label>
                <p className="header--content--right--card--number">{cart?.length || 0}</p>
              </div>

              {user ? (
                <div ref={userMenuRef} className="header--content--right--user" onClick={() => setShowInFor(!showInFor)}>
                  <label>
                    <FaRegUser />
                  </label>
                  {showInFor && (
                    <div className="header--content--right--user--show" onClick={(e) => e.stopPropagation()}>
                      {isAdmin(user?.role) && (
                        <>
                          <div onClick={() => navigate("/quan-tri")}>
                            <p>Quản lý</p>
                          </div>
                          {settings?.features?.miniGames?.enabled && (
                            <div onClick={() => navigate("/mini-games")}>
                              <p>Mini Games</p>
                            </div>
                          )}
                        </>
                      )}
                      <div onClick={() => navigate("/tai-khoan")}>
                        <p>Tài khoản</p>
                      </div>
                      <div onClick={() => navigate("/don-hang")}>
                        <p>Đơn hàng</p>
                      </div>
                      {settings?.features?.loyaltyProgram?.enabled && (
                        <div onClick={() => navigate("/doi-thuong")}>
                          <p>Đổi Thưởng</p>
                        </div>
                      )}
                      <div
                        onClick={() => {
                          Cookies.remove("accesstoken");
                          dispatch(getUser(null));
                          navigate("/dang-nhap");
                        }}
                      >
                        <p>Đăng xuất</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="authen" onClick={() => navigate("/dang-nhap")}>
                  Đăng nhập
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="search">
          {showSearch && (
            <div className="header--search">
              <label>
                <RiSearchLine />
              </label>
              <Input placeholder="Tìm kiếm sản phẩm" onChange={handleSearch} />
              <label onClick={handleStatusSearch}>
                <MdClose />
              </label>
              <div className="header--search--list">
                {listSearch?.map((item) => (
                  <div className="header--search--list--box" key={item._id} onClick={() => handleClickSearch(item)}>
                    <div className="header--search--list--box--left">
                      <img src={item?.image?.[0]?.url?.startsWith('/') ? `${process.env.NEXT_PUBLIC_SOCKET_URL}${item.image[0].url}` : item?.image?.[0]?.url} alt="" />
                    </div>
                    <div className="header--search--list--box--right">
                      <h3>{item?.name}</h3>
                      <h2>{formatNumber(item?.price)}</h2>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {showSearch && <Screen />}
      </div>
    </div>
  );
}

export default HeaderSplit;
