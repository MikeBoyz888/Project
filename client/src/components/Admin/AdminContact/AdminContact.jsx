import React, { memo, useState, useEffect } from "react";
import { Table, Tag, Button, Space, Modal, Input, Select, Badge, Image, Row, Col, Card, Statistic } from "antd";
import { DeleteOutlined, EyeOutlined, ReloadOutlined } from "@ant-design/icons";
import { FaInbox, FaUserPlus, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import * as contactApi from "../../../api/contact";
import { getContactStats } from "../../../api/stats";

const { TextArea } = Input;
const { Option } = Select;

const STATUS_MAP = {
  pending: { label: "Chờ xử lý", color: "orange" },
  contacted: { label: "Đã liên hệ", color: "blue" },
  resolved: { label: "Đã xử lý", color: "green" },
};

function AdminContact() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [detailModal, setDetailModal] = useState(null);
  const [updateNote, setUpdateNote] = useState("");
  const [stats, setStats] = useState({ totalContacts: 0, pendingContacts: 0, resolvedContacts: 0 });

  const fetchStats = async () => {
    try {
      const res = await getContactStats();
      if (res?.success) setStats(res.stats);
    } catch (e) {
      console.log(e);
    }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const query = { page, limit: 15 };
      if (filterStatus) query.status = filterStatus;
      const res = await contactApi.getContacts(query);
      if (res.success) {
        setContacts(res.contacts);
        setTotal(res.total);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [page, filterStatus]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await contactApi.updateContactStatus(id, { status, note: updateNote });
      if (res.success) {
        toast.success("Cập nhật trạng thái thành công");
        fetchContacts();
        if (detailModal?._id === id) {
          setDetailModal({ ...detailModal, status, note: updateNote });
        }
      }
    } catch (err) {
      toast.error("Cập nhật thất bại");
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Xác nhận xóa?",
      text: "Bạn có chắc muốn xóa liên hệ này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });
    if (result.isConfirmed) {
      try {
        const res = await contactApi.deleteContact(id);
        if (res.success) {
          toast.success("Đã xóa liên hệ");
          fetchContacts();
        }
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }
  };

  const getProductImage = (record) => {
    const product = record.product;
    if (product && product.image && product.image.length > 0) {
      const img = product.image[0];
      const url = img.url?.startsWith("/") ? `${process.env.REACT_APP_SOCKET_URL}${img.url}` : img.url;
      return url;
    }
    return null;
  };

  const columns = [
    {
      title: "Khách hàng",
      key: "customer",
      width: 180,
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{record.name}</div>
          <a href={`tel:${record.phone}`} style={{ color: "#1890ff", fontSize: 13 }}>{record.phone}</a>
        </div>
      ),
    },
    {
      title: "Sản phẩm quan tâm",
      key: "product",
      width: 280,
      render: (_, record) => {
        const imgUrl = getProductImage(record);
        const productName = record.product?.name || record.productName;
        if (!productName) return <span style={{ color: "#999" }}>Tư vấn chung</span>;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {imgUrl ? (
              <Image
                src={imgUrl}
                alt={productName}
                width={50}
                height={50}
                style={{ objectFit: "cover", borderRadius: 6, border: "1px solid #f0f0f0" }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN88P/BfwAJhAPk3KFb2AAAAABJRU5ErkJggg=="
              />
            ) : (
              <div style={{ width: 50, height: 50, borderRadius: 6, backgroundColor: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📱</div>
            )}
            <div>
              <div style={{ fontWeight: 500, fontSize: 13, lineHeight: 1.3, maxWidth: 190 }}>{productName}</div>
              {record.product?.slug && (
                <a href={`/san-pham/${record.product.slug}`} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: "#1890ff" }}>Xem sản phẩm →</a>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: "Tin nhắn",
      dataIndex: "message",
      key: "message",
      width: 200,
      ellipsis: true,
      render: (text) => text || <span style={{ color: "#bbb", fontStyle: "italic" }}>Không có tin nhắn</span>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status) => {
        const s = STATUS_MAP[status] || STATUS_MAP.pending;
        return <Tag color={s.color}>{s.label}</Tag>;
      },
    },
    {
      title: "Ngày gửi",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (date) => {
        const d = new Date(date);
        return (
          <div style={{ fontSize: 12 }}>
            <div>{d.toLocaleDateString("vi-VN")}</div>
            <div style={{ color: "#999" }}>{d.toLocaleTimeString("vi-VN")}</div>
          </div>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      width: 170,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setDetailModal(record);
              setUpdateNote(record.note || "");
            }}
          >
            Chi tiết
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record._id)}
          />
        </Space>
      ),
    },
  ];

  const pendingCount = contacts.filter((c) => c.status === "pending").length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>
          Quản lý Liên hệ{" "}
          {pendingCount > 0 && (
            <Badge count={pendingCount} style={{ marginLeft: 8 }} />
          )}
        </h2>
        <Space>
          <Select
            style={{ width: 160 }}
            placeholder="Lọc trạng thái"
            allowClear
            value={filterStatus || undefined}
            onChange={(val) => {
              setFilterStatus(val || "");
              setPage(1);
            }}
          >
            <Option value="pending">Chờ xử lý</Option>
            <Option value="contacted">Đã liên hệ</Option>
            <Option value="resolved">Đã xử lý</Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={fetchContacts}>
            Làm mới
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="Tổng Số Liên Hệ" 
              value={stats.totalContacts} 
              prefix={<FaInbox style={{ color: '#1890ff' }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="Chờ Xử Lý" 
              value={stats.pendingContacts} 
              prefix={<FaUserPlus style={{ color: '#faad14' }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic 
              title="Đã Xử Lý" 
              value={stats.resolvedContacts} 
              prefix={<FaCheckCircle style={{ color: '#52c41a' }} />} 
            />
          </Card>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={contacts}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 15,
          onChange: (p) => setPage(p),
          showTotal: (t) => `Tổng ${t} liên hệ`,
        }}
        scroll={{ x: 1100 }}
      />

      <Modal
        title="Chi tiết liên hệ"
        open={!!detailModal}
        onCancel={() => setDetailModal(null)}
        footer={null}
        width={600}
      >
        {detailModal && (
          <div>
            {/* Product info card */}
            {(detailModal.product || detailModal.productName) && (
              <div style={{
                display: "flex", alignItems: "center", gap: 16, padding: 16,
                backgroundColor: "#fafafa", borderRadius: 8, marginBottom: 20, border: "1px solid #f0f0f0"
              }}>
                {getProductImage(detailModal) ? (
                  <Image
                    src={getProductImage(detailModal)}
                    alt={detailModal.product?.name || detailModal.productName}
                    width={80}
                    height={80}
                    style={{ objectFit: "cover", borderRadius: 8 }}
                  />
                ) : (
                  <div style={{ width: 80, height: 80, borderRadius: 8, backgroundColor: "#e8e8e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>📱</div>
                )}
                <div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{detailModal.product?.name || detailModal.productName}</div>
                  {detailModal.product?.slug && (
                    <a href={`/san-pham/${detailModal.product.slug}`} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#1890ff" }}>Xem trang sản phẩm →</a>
                  )}
                </div>
              </div>
            )}

            {/* Customer info */}
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ margin: "0 0 12px", color: "#333" }}>Thông tin khách hàng</h4>
              <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: "8px 0", fontSize: 14 }}>
                <span style={{ fontWeight: 600, color: "#666" }}>Họ tên:</span>
                <span>{detailModal.name}</span>
                <span style={{ fontWeight: 600, color: "#666" }}>Số ĐT:</span>
                <span><a href={`tel:${detailModal.phone}`} style={{ color: "#1890ff" }}>{detailModal.phone}</a></span>
                {detailModal.message && (
                  <>
                    <span style={{ fontWeight: 600, color: "#666" }}>Tin nhắn:</span>
                    <span>{detailModal.message}</span>
                  </>
                )}
                <span style={{ fontWeight: 600, color: "#666" }}>Trạng thái:</span>
                <span>
                  <Tag color={STATUS_MAP[detailModal.status]?.color}>
                    {STATUS_MAP[detailModal.status]?.label}
                  </Tag>
                </span>
                <span style={{ fontWeight: 600, color: "#666" }}>Ngày gửi:</span>
                <span>{new Date(detailModal.createdAt).toLocaleString("vi-VN")}</span>
              </div>
            </div>

            {/* Admin actions */}
            <div style={{ borderTop: "1px solid #f0f0f0", paddingTop: 16 }}>
              <p style={{ fontWeight: 600, marginBottom: 8 }}>Ghi chú admin:</p>
              <TextArea
                rows={3}
                value={updateNote}
                onChange={(e) => setUpdateNote(e.target.value)}
                placeholder="Ghi chú khi liên hệ khách..."
              />
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <Button
                  type="primary"
                  style={{ backgroundColor: "#1890ff" }}
                  onClick={() => handleUpdateStatus(detailModal._id, "contacted")}
                >
                  Đánh dấu đã liên hệ
                </Button>
                <Button
                  type="primary"
                  style={{ backgroundColor: "#52c41a" }}
                  onClick={() => handleUpdateStatus(detailModal._id, "resolved")}
                >
                  Đánh dấu đã xử lý
                </Button>
                <Button onClick={() => handleUpdateStatus(detailModal._id, "pending")}>
                  Đặt lại chờ
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default memo(AdminContact);
