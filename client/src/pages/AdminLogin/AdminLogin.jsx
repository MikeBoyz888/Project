import React, { memo, useState, useEffect } from "react";
import { Card, Input, Button as AntButton } from "antd";
import Button from "../../componets/common/Button/Button";
import { useForm } from "react-hook-form";
import withBase from "../../hocs/withBase";
import * as UserService from "../../api/user";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../redux/slice/userSlice";
import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import { isAdmin, getRoleCode } from "../../helper/roleHelper";
import { useTheme } from "../../contexts/ThemeContext";

function AdminLogin({ navigate, dispatch: propsDispatch }) {
  const { theme } = useTheme();
  const reduxDispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [isShowPassword, setIsShowPassword] = useState(false);
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await UserService.login(data);
     
      if (res?.success) {
        if (!isAdmin(res.user?.role)) {
          toast.error("Tài khoản này không có quyền admin");
          return;
        }
        Cookies.set("accesstoken", res.token);
        reduxDispatch(getUser(res.user));
        localStorage.setItem("userRole", getRoleCode(res.user.role));
       
        reset();
        
        setTimeout(() => {
          navigate("/quan-tri");
        }, 100);
      }
    } catch (e) {
      toast.error(e?.response?.data?.mes || "Đăng nhập thất bại");
      console.log(e);
    }
  };

  useEffect(() => {
  
    if (user && isAdmin(user.role)) {
      navigate("/quan-tri");
    }
  }, [user, navigate]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: theme?.backgroundSecondaryColor || theme?.backgroundColor || "#f0f2f5", padding: 24, fontFamily: theme?.fontFamily || "inherit" }}>
      <Card style={{ 
        width: "100%", maxWidth: 400, 
        boxShadow: `0 8px 24px ${theme?.shadowColor || 'rgba(0,0,0,0.1)'}`,
        background: theme?.surfaceColor || theme?.cardBackgroundColor || "#ffffff",
        borderColor: theme?.borderColor || "#f0f0f0",
        borderRadius: `${theme?.borderRadius || 8}px`,
        borderWidth: "1px",
        borderStyle: "solid"
      }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, marginBottom: 8, color: theme?.textColor || "#333", fontWeight: "bold" }}>🔒 Đăng nhập Admin</h1>
          <p style={{ color: theme?.textSecondaryColor || "#888", margin: 0 }}>Chỉ dành cho quản trị viên hệ thống</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8, color: theme?.textColor || "#333", fontWeight: 500 }}>Email</label>
            <input
              type="email"
              placeholder="Nhập email admin"
              style={{
                width: "100%",
                height: "40px",
                padding: "0 12px",
                outline: "none",
                boxSizing: "border-box",
                borderRadius: `${theme?.borderRadius || 6}px`,
                border: `1px solid ${theme?.inputBorderColor || "#d9d9d9"}`,
                background: theme?.inputBackgroundColor || "#ffffff",
                color: theme?.inputTextColor || "#333"
              }}
              {...register("email", {
                required: "Email là bắt buộc",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@([A-Z0-9-]+\.)+[A-Z]{2,}$/i,
                  message: "Email không hợp lệ",
                },
              })}
            />
            {errors.email && <span style={{ color: theme?.dangerColor || "#ff4d4f", fontSize: 13, marginTop: 4, display: "block" }}>{errors.email.message}</span>}
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 8, color: theme?.textColor || "#333", fontWeight: 500 }}>Mật khẩu</label>
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              style={{
                width: "100%",
                height: "40px",
                padding: "0 12px",
                outline: "none",
                boxSizing: "border-box",
                borderRadius: `${theme?.borderRadius || 6}px`,
                border: `1px solid ${theme?.inputBorderColor || "#d9d9d9"}`,
                background: theme?.inputBackgroundColor || "#ffffff",
                color: theme?.inputTextColor || "#333"
              }}
              {...register("password", {
                required: "Mật khẩu là bắt buộc",
                minLength: {
                  value: 6,
                  message: "Mật khẩu phải ít nhất 6 ký tự",
                },
              })}
            />
            {errors.password && <span style={{ color: theme?.dangerColor || "#ff4d4f", fontSize: 13, marginTop: 4, display: "block" }}>{errors.password.message}</span>}
          </div>

          <AntButton 
            htmlType="submit" 
            size="large" 
            block
            style={{
              background: theme?.buttonPrimaryBg || theme?.primaryColor || "#1890ff",
              color: theme?.buttonPrimaryText || "#ffffff",
              borderColor: theme?.buttonPrimaryBg || theme?.primaryColor || "#1890ff",
              borderRadius: `${theme?.borderRadius || 6}px`,
              fontWeight: "bold",
              height: 44
            }}
          >
            Đăng nhập
          </AntButton>
        </form>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <p style={{ color: theme?.textLightColor || "#888", margin: 0, fontSize: 13 }}>Nếu không phải admin, vui lòng quay lại sau</p>
        </div>
      </Card>
    </div>
  );
}

export default withBase(memo(AdminLogin));
