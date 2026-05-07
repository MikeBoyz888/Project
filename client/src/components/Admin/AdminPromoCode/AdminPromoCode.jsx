import React, { useState, useEffect } from "react";
import { Table, Button, Space, Tag, Modal as AntModal, Input, Checkbox } from "antd";
import { toast } from "react-toastify";
import {
  getAllPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
} from "../../../api/adminPromoCode";

function AdminPromoCode() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCode, setEditingCode] = useState(null);
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage",
    discountValue: 0,
    minOrderValue: 0,
    maxDiscount: 0,
    usageLimit: 1,
    perUserLimit: 1,
    expiryDate: "",
    description: "",
    pointsCost: "",
    pointType: "shop",
    redemptionCooldown: 24,
    isActive: true,
    isPublic: false,
  });

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    setLoading(true);
    try {
      const data = await getAllPromoCodes();
      if (data.success) {
        setPromoCodes(data.data || []);
      } else {
        toast.error(data.message || "Không thể tải danh sách mã giảm giá");
      }
    } catch (error) {
      console.error("Error fetching promo codes:", error);
      toast.error("Không thể tải danh sách mã giảm giá");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = editingCode
        ? await updatePromoCode(editingCode._id, formData)
        : await createPromoCode(formData);

      if (data.success) {
        toast.success(
          editingCode ? "Cập nhật thành công" : "Tạo mã thành công"
        );
        setShowModal(false);
        resetForm();
        fetchPromoCodes();
      } else {
        toast.error(data.message || "Có lỗi xảy ra");
      }
    } catch (error) {
      toast.error("Không thể lưu mã giảm giá");
    }
  };

  const handleEdit = (code) => {
    setEditingCode(code);
    setFormData({
      code: code.code,
      discountType: code.discountType,
      discountValue: code.discountValue,
      minOrderValue: code.minOrderValue || 0,
      maxDiscount: code.maxDiscount || 0,
      usageLimit: code.usageLimit,
      perUserLimit: code.perUserLimit,
      expiryDate: code.expiryDate ? code.expiryDate.split("T")[0] : "",
      description: code.description || "",
      pointsCost: code.pointsCost || "",
      pointType: code.pointType || "shop",
      redemptionCooldown: code.redemptionCooldown || 24,
      isActive: code.isActive,
      isPublic: code.isPublic || false,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    AntModal.confirm({
      title: "Bạn có chắc muốn xóa mã này?",
      onOk: async () => {
        try {
          const data = await deletePromoCode(id);
          if (data.success) {
            toast.success("Xóa thành công");
            fetchPromoCodes();
          } else {
            toast.error(data.message || "Không thể xóa");
          }
        } catch (error) {
          toast.error("Có lỗi xảy ra");
        }
      },
    });
  };

  const resetForm = () => {
    setFormData({
      code: "",
      discountType: "percentage",
      discountValue: 0,
      minOrderValue: 0,
      maxDiscount: 0,
      usageLimit: 1,
      perUserLimit: 1,
      expiryDate: "",
      description: "",
      pointsCost: "",
      pointType: "shop",
      redemptionCooldown: 24,
      isActive: true,
      isPublic: false,
    });
    setEditingCode(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>Quản lý Mã Giảm Giá</h1>
        <Button
          type="primary"
          size="large"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          + Tạo mã mới
        </Button>
      </div>

      <Table
        loading={loading}
        dataSource={promoCodes?.map(code => ({ ...code, key: code._id })) || []}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1200 }}
        columns={[
          {
            title: "Mã",
            dataIndex: "code",
            key: "code",
            width: 150,
          },
          {
            title: "Loại",
            dataIndex: "discountType",
            key: "discountType",
            width: 120,
            render: (type) => type === "percentage" ? "Phần trăm" : "Cố định",
          },
          {
            title: "Giá trị",
            key: "discountValue",
            width: 120,
            render: (_, record) => 
              record.discountType === "percentage"
                ? `${record.discountValue}%`
                : `${record.discountValue.toLocaleString()}đ`,
          },
          {
            title: "Đơn tối thiểu",
            dataIndex: "minOrderValue",
            key: "minOrderValue",
            width: 130,
            render: (value) => `${value?.toLocaleString()}đ`,
          },
          {
            title: "Hết hạn",
            dataIndex: "expiryDate",
            key: "expiryDate",
            width: 130,
            render: (date) => date ? new Date(date).toLocaleDateString("vi-VN") : "Vô thời hạn",
          },
          {
            title: "Công khai",
            dataIndex: "isPublic",
            key: "isPublic",
            width: 100,
            render: (isPublic) => (
              <Tag color={isPublic ? "green" : "default"}>
                {isPublic ? "Công khai" : "Riêng tư"}
              </Tag>
            ),
          },
          {
            title: "Trạng thái",
            dataIndex: "isActive",
            key: "isActive",
            width: 120,
            render: (isActive) => (
              <Tag color={isActive ? "success" : "error"}>
                {isActive ? "Hoạt động" : "Tắt"}
              </Tag>
            ),
          },
          {
            title: "Đã dùng",
            key: "usedBy",
            width: 100,
            render: (_, record) => `${record.usedBy?.length || 0}/${record.usageLimit}`,
          },
          {
            title: "Thao tác",
            key: "action",
            width: 150,
            render: (_, record) => (
              <Space>
                <Button type="primary" onClick={() => handleEdit(record)}>
                  Sửa
                </Button>
                <Button danger onClick={() => handleDelete(record._id)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <AntModal
        title={editingCode ? "Chỉnh sửa mã" : "Tạo mã mới"}
        open={showModal}
        onCancel={() => {
          setShowModal(false);
          resetForm();
        }}
        footer={null}
        width={800}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Mã giảm giá *</label>
              <Input
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                required
                placeholder="VD: SUMMER2024"
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Loại giảm giá *</label>
              <select
                name="discountType"
                value={formData.discountType}
                onChange={handleInputChange}
                style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #d9d9d9" }}
              >
                <option value="percentage">Phần trăm (%)</option>
                <option value="fixed">Cố định (VNĐ)</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Giá trị giảm *</label>
              <Input
                type="number"
                name="discountValue"
                value={formData.discountValue}
                onChange={handleInputChange}
                required
                min="0"
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Giá trị đơn tối thiểu</label>
              <Input
                type="number"
                name="minOrderValue"
                value={formData.minOrderValue}
                onChange={handleInputChange}
                min="0"
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Giảm tối đa (nếu %)</label>
              <Input
                type="number"
                name="maxDiscount"
                value={formData.maxDiscount}
                onChange={handleInputChange}
                min="0"
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Ngày hết hạn</label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #d9d9d9" }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Số lần sử dụng tối đa</label>
              <Input
                type="number"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleInputChange}
                min="1"
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Giới hạn mỗi người</label>
              <Input
                type="number"
                name="perUserLimit"
                value={formData.perUserLimit}
                onChange={handleInputChange}
                min="1"
              />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8 }}>Mô tả</label>
            <Input.TextArea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Mô tả về mã giảm giá"
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Điểm cần thiết để đổi</label>
              <Input
                type="number"
                name="pointsCost"
                value={formData.pointsCost}
                onChange={handleInputChange}
                min="0"
                placeholder="Để trống nếu không dùng làm phần thưởng"
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Loại điểm</label>
              <select
                name="pointType"
                value={formData.pointType}
                onChange={handleInputChange}
                style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #d9d9d9" }}
              >
                <option value="shop">Điểm mua hàng (Shop Points)</option>
                <option value="game">Điểm chơi game (Game Points)</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8 }}>Thời gian chờ giữa các lần đổi (giờ)</label>
            <Input
              type="number"
              name="redemptionCooldown"
              value={formData.redemptionCooldown}
              onChange={handleInputChange}
              min="1"
              placeholder="24"
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <Checkbox
              name="isActive"
              checked={formData.isActive}
              onChange={handleInputChange}
            >
              Kích hoạt mã
            </Checkbox>
          </div>

          <div style={{ marginBottom: 16 }}>
            <Checkbox
              name="isPublic"
              checked={formData.isPublic}
              onChange={handleInputChange}
            >
              Mã công khai (hiển thị cho tất cả user)
            </Checkbox>
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              Hủy
            </Button>
            <Button type="primary" htmlType="submit">
              {editingCode ? "Cập nhật" : "Tạo mã"}
            </Button>
          </div>
        </form>
      </AntModal>
    </div>
  );
}

export default AdminPromoCode;
