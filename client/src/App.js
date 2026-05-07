import { ConfigProvider } from "antd";
import { Route, BrowserRouter as Router, Routes, } from "react-router-dom";
import Hompage from "./pages/Hompage/Hompage.jsx";
import { fetchCategory } from "./redux/slice/categorySlice.js";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProduct } from "./redux/slice/productSlice.js";
import ProductPage from "./pages/ProductPage/ProductPage.jsx";
import Layout from "./componets/Layout/Layout.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProductInfor from "./pages/ProductPage/ProductInforPage/ProductInfor.jsx";
import AdminPage from "./pages/AdminPage/AdminPage.jsx";
import Pertional from "./pages/PertionalPage/Pertional.jsx";
import Payment from "./pages/PaymentPage/Payment.jsx";
import Order from "./pages/OrderPage/Order.jsx";
import BlogInfor from "./pages/Blog/BlogInfor/BlogInfor.jsx";
import BlogPage from "./pages/Blog/BlogPage/BlogPage.jsx";
import Fchat from "./componets/fchat/Fchat.jsx";
import WishlistPage from "./componets/wishlist/WishlistPage.jsx";
import MiniGames from "./pages/MiniGamesPage/MiniGames.jsx";
import Rewards from "./pages/RewardsPage/Rewards.jsx";
import MaintenancePage from "./pages/MaintenancePage/MaintenancePage.jsx";
import AdminLogin from "./pages/AdminLogin/AdminLogin.jsx";
import { SettingsProvider, useSettings } from "./contexts/SettingsContext.jsx";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext.jsx";
import TestTheme from "./pages/TestTheme.jsx";
import { isAdmin } from "./helper/roleHelper.js";

function AppContent() {
  const { user } = useSelector((state) => state.user);
  const { settings, loading, refetchSettings } = useSettings();
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const pollingIntervalRef = useRef(null);

  const fetchdataCategory = async () => {
    dispatch(fetchCategory());
  };
  const fetchProducts = async () => {
    dispatch(fetchProduct());
  };

  useEffect(() => {
    fetchdataCategory();
    fetchProducts();
  }, []);

  // Dynamic page title & favicon from settings
  useEffect(() => {
    if (settings?.websiteName) {
      document.title = settings.websiteName;
    }
    if (settings?.websiteLogo) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = settings.websiteLogo;
    }
  }, [settings?.websiteName, settings?.websiteLogo]);

  useEffect(() => {
    if (!user?.role || isAdmin(user.role)) return;

    pollingIntervalRef.current = setInterval(() => {
      refetchSettings();
    }, 10000);

    return () => clearInterval(pollingIntervalRef.current);
  }, [user, refetchSettings]);

  if (loading) {
    return <div className="App">Đang tải...</div>;
  }

  const antdTheme = {
    token: {
      colorPrimary: theme?.primaryColor,
      colorSuccess: theme?.successColor,
      colorWarning: theme?.warningColor,
      colorError: theme?.dangerColor,
      colorInfo: theme?.infoColor,
      borderRadius: parseInt(theme?.borderRadius) || 8,
      fontFamily: theme?.fontFamily,
    },
    components: {
      Input: {
        colorBgContainer: theme?.inputBackgroundColor || '#ffffff',
        colorBorder: theme?.inputBorderColor || theme?.borderColor,
        colorText: theme?.inputTextColor || theme?.textColor,
      },
      InputNumber: {
        colorBgContainer: theme?.inputBackgroundColor || '#ffffff',
        colorBorder: theme?.inputBorderColor || theme?.borderColor,
        colorText: theme?.inputTextColor || theme?.textColor,
      },
      Select: {
        colorBgContainer: theme?.inputBackgroundColor || '#ffffff',
        colorBorder: theme?.inputBorderColor || theme?.borderColor,
        colorText: theme?.inputTextColor || theme?.textColor,
      },
      Button: {
        colorPrimary: theme?.buttonPrimaryBg || theme?.primaryColor,
        primaryColor: theme?.buttonPrimaryText || '#fff',
      }
    }
  };

  const renderStorefront = (children) => (
    <ConfigProvider theme={antdTheme}>{children}</ConfigProvider>
  );

  return (
    <div className="App">
      <Router>
        {settings?.maintenanceMode && !isAdmin(user?.role) ? (
          renderStorefront(
            <Routes>
              <Route path="/quan-tri-dang-nhap" element={<AdminLogin />} />
              <Route path="/admin-login" element={<AdminLogin />} />
              <Route path="*" element={<MaintenancePage message={settings.maintenanceMessage} />} />
            </Routes>
          )
        ) : (
          <Routes>
            <Route
              path="/"
              element={renderStorefront(
                <Layout>
                  <Hompage />
                </Layout>
              )}
            />
            <Route
              path="danh-muc/:category"
              element={renderStorefront(
                <Layout>
                  <ProductPage />
                </Layout>
              )}
            />
            <Route path="/dang-nhap" element={<Auth />} />
            
            {/* ADMIN ROUTES - NOT WRAPPED IN STOREFRONT THEME */}
            <Route path="/quan-tri-dang-nhap" element={<AdminLogin />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/quan-tri" element={<AdminPage />} />

            <Route
              path="/san-pham/:slug"
              element={renderStorefront(
                <Layout>
                  <ProductInfor />
                </Layout>
              )}
            />
            <Route
              path="/tai-khoan"
              element={renderStorefront(
                <Layout>
                  <Pertional />
                </Layout>
              )}
            />
            <Route
              path="/thanh-toan"
              element={renderStorefront(
                <Layout>
                  <Payment />
                </Layout>
              )}
            />
            <Route
              path="/don-hang"
              element={renderStorefront(
                <Layout>
                  <Order />
                </Layout>
              )}
            />
            <Route
              path="/tin-tuc"
              element={renderStorefront(
                <Layout>
                  <BlogPage />
                </Layout>
              )}
            />
            <Route
              path="/tin-tuc/:id"
              element={renderStorefront(
                <Layout>
                  <BlogInfor />
                </Layout>
              )}
            />
            <Route
              path="/yeu-thich"
              element={renderStorefront(
                <Layout>
                  <WishlistPage />
                </Layout>
              )}
            />
            <Route
              path="/mini-games"
              element={renderStorefront(
                <Layout>
                  <MiniGames />
                </Layout>
              )}
            />
            <Route
              path="/doi-thuong"
              element={renderStorefront(
                <Layout>
                  <Rewards />
                </Layout>
              )}
            />
            <Route
              path="/test-theme"
              element={renderStorefront(<TestTheme />)}
            />
          </Routes>
        )}
        {!(settings?.maintenanceMode && !isAdmin(user?.role)) && <Fchat />}
      </Router>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
}

function App() {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SettingsProvider>
  );
}

export default App;
