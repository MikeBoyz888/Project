import React, { memo, useState, useEffect } from "react";
import { Table, Button, Space, Tag, Modal, Input, DatePicker, InputNumber, Checkbox, Upload, Row, Col, Card, Statistic } from "antd";
import { FaPencilAlt, FaCalendarAlt, FaCalendarCheck, FaCalendarTimes } from "react-icons/fa";
import { AiOutlineDelete } from "react-icons/ai";
import { UploadOutlined } from "@ant-design/icons";
import Swal from "sweetalert2";
import * as eventApi from "../../../api/event";
import * as productApi from "../../../api/product";
import { getEventStats } from "../../../api/stats";
import { CiCirclePlus } from "react-icons/ci";
import { useForm, Controller } from "react-hook-form";
import { toast } from "react-toastify";
import withBase from "../../../hocs/withBase";
import LoadingItem from "../../Loading/LoadingItem";
import moment from "moment";

const { TextArea } = Input;

function AdminEvent() {
  const [products, setProducts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenUpdate, setIsOpenUpdate] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [valueUpdated, setValueUpdated] = useState(null);
  const [banner, setBanner] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [stats, setStats] = useState({ totalEvents: 0, activeEvents: 0, inactiveEvents: 0 });
  const { control, handleSubmit, reset, watch } = useForm();

  const fetchStats = async () => {
    try {
      const res = await getEventStats();
      if (res?.success) setStats(res.stats);
    } catch (e) {
      console.log(e);
    }
  };

  const startDate = watch("startDate");
  const endDate = watch("endDate");

  useEffect(() => {
    fetchEvents();
  }, [currentPage]);

  useEffect(() => {
    fetchProducts();
    fetchStats();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await productApi.getProduct({ page: 1, limit: 1000 });
      console.log("Products response:", res);
      if (res?.success) {
        console.log("Setting products:", res.products);
        setProducts(res.products || []);
      } else {
        console.error("API response not successful:", res);
      }
    } catch (e) {
      console.error("Error fetching products:", e);
      toast.error("Lỗi tải sản phẩm");
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getAllEvents(currentPage, 10, undefined);
      if (res?.success) {
        setEvents(res.events || []);
        setTotalPages(res.totalPages || 1);
      }
    } catch (e) {
      toast.error("Lỗi tải sự kiện");
    } finally {
      setLoading(false);
    }
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBanner(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const onSubmit = async (formData) => {
    try {
      if (!selectedProducts.length) {
        toast.warning("Vui lòng chọn ít nhất 1 sản phẩm");
        return;
      }

      const data = {
        name: formData.name,
        description: formData.description,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        discountPercent: parseFloat(formData.discountPercent),
        products: selectedProducts,
        banner: banner,
      };

      setLoading(true);
      const res = await eventApi.createEvent(data);
      setLoading(false);

      if (res?.success) {
        toast.success("Tạo sự kiện thành công");
        setBanner(null);
        setSelectedProducts([]);
        reset();
        setIsOpen(false);
        fetchEvents();
      }
    } catch (e) {
      setLoading(false);
      toast.error(e?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };

  const onUpdate = async (formData) => {
    try {
      if (!selectedProducts.length) {
        toast.warning("Vui lòng chọn ít nhất 1 sản phẩm");
        return;
      }

      const data = {
        name: formData.name,
        description: formData.description,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        discountPercent: parseFloat(formData.discountPercent),
        products: selectedProducts,
        banner: banner,
        isActive: formData.isActive || true,
      };

      setLoading(true);
      const res = await eventApi.updateEvent(valueUpdated._id, data);
      setLoading(false);

      if (res?.success) {
        toast.success("Cập nhật sự kiện thành công");
        setBanner(null);
        setSelectedProducts([]);
        reset();
        setIsOpenUpdate(false);
        fetchEvents();
      }
    } catch (e) {
      setLoading(false);
      toast.error(e?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };

  const handleDelete = async (event) => {
    Swal.fire({
      title: "Bạn có muốn xóa sự kiện này?",
      text: "Hành động này không thể hoàn tác",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setLoading(true);
          const res = await eventApi.deleteEvent(event._id);
          setLoading(false);

          if (res?.success) {
            toast.success("Xóa sự kiện thành công");
            fetchEvents();
          }
        } catch (e) {
          setLoading(false);
          toast.error("Lỗi xóa sự kiện");
        }
      }
    });
  };

  const handleOpenEdit = (record) => {
    setValueUpdated(record);
    setSelectedProducts(record.products?.map((p) => p._id) || []);
    setBanner(null);
    setIsOpenUpdate(true);
  };

  const handleOpenCreate = () => {
    reset();
    setSelectedProducts([]);
    setBanner(null);
    setIsOpen(true);
  };

  const columns = [
    {
      title: "Tên Sự Kiện",
      dataIndex: "name",
      key: "name",
      width: 200,
    },
    {
      title: "Giảm Giá",
      dataIndex: "discountPercent",
      key: "discountPercent",
      width: 100,
      render: (value) => `${value}%`,
    },
    {
      title: "Ngày Bắt Đầu",
      dataIndex: "startDate",
      key: "startDate",
      width: 180,
      render: (value) => moment(value).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Ngày Kết Thúc",
      dataIndex: "endDate",
      key: "endDate",
      width: 180,
      render: (value) => moment(value).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Sản Phẩm",
      dataIndex: "products",
      key: "products",
      width: 120,
      render: (products) => `${products?.length || 0} sản phẩm`,
    },
    {
      title: "Trạng Thái",
      dataIndex: "isActive",
      key: "isActive",
      width: 120,
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Kích hoạt" : "Tắt"}
        </Tag>
      ),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<FaPencilAlt />}
            onClick={() => handleOpenEdit(record)}
            title="Chỉnh sửa"
          />
          <Button
            danger
            icon={<AiOutlineDelete />}
            onClick={() => handleDelete(record)}
            title="Xóa"
          />
        </Space>
      ),
    },
  ];

  return (
    <LoadingItem isLoading={loading}>
      <div>
        <h2 style={{ marginBottom: 16 }}>Quản Lý Sự Kiện</h2>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Sự Kiện" 
                value={stats.totalEvents} 
                prefix={<FaCalendarAlt style={{ color: '#1890ff' }} />} 
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Sự Kiện Kích Hoạt" 
                value={stats.activeEvents} 
                prefix={<FaCalendarCheck style={{ color: '#52c41a' }} />} 
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Sự Kiện Tạm Dừng" 
                value={stats.inactiveEvents} 
                prefix={<FaCalendarTimes style={{ color: '#cf1322' }} />} 
              />
            </Card>
          </Col>
        </Row>

        <div style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<CiCirclePlus size={20} />} onClick={handleOpenCreate} size="large">
            Tạo Sự Kiện
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={events?.map(item => ({ ...item, key: item._id })) || []}
          pagination={{
            current: currentPage,
            total: totalPages * 10,
            pageSize: 10,
            onChange: setCurrentPage,
            showTotal: (total) => `Tổng: ${total} sự kiện`,
          }}
          scroll={{ x: 1200 }}
        />

        {/* Modal Create */}
        <Modal
          title={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>Tạo Sự Kiện Giảm Giá</span>}
          open={isOpen}
          onCancel={() => setIsOpen(false)}
          footer={null}
          width={850}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Tên Sự Kiện *</label>
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => <Input {...field} size="large" placeholder="VD: Flash Sale 11/11" />}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Mô Tả *</label>
                <Controller
                  name="description"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => <TextArea {...field} rows={4} placeholder="Mô tả sự kiện chi tiết..." />}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Ngày Bắt Đầu *</label>
                  <Controller
                    name="startDate"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => <Input type="datetime-local" {...field} size="large" />}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Ngày Kết Thúc *</label>
                  <Controller
                    name="endDate"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => <Input type="datetime-local" {...field} size="large" />}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Phần Trăm Giảm Giá (%) *</label>
                <Controller
                  name="discountPercent"
                  control={control}
                  rules={{ required: true, min: 0, max: 100 }}
                  render={({ field }) => <InputNumber {...field} style={{ width: "100%" }} size="large" min={0} max={100} placeholder="VD: 20" />}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Banner</label>
                <Upload
                  accept="image/*"
                  beforeUpload={(file) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setBanner(reader.result);
                    };
                    reader.readAsDataURL(file);
                    return false;
                  }}
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh banner</Button>
                </Upload>
                {banner && (
                  <img
                    src={banner}
                    alt="preview"
                    style={{ width: "100%", maxWidth: 400, height: "auto", objectFit: "cover", borderRadius: 6, marginTop: 8 }}
                  />
                )}
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Chọn Sản Phẩm * ({products?.length || 0} sản phẩm)</label>
                <div style={{ 
                  maxHeight: 350, 
                  overflowY: "auto", 
                  backgroundColor: '#f8f9fa',
                  border: `1px solid #dee2e6`, 
                  borderRadius: '8px', 
                  padding: 12 
                }}>
                  {products && products.length > 0 ? (
                    products.map((product) => (
                      <label key={product._id} style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: 12, 
                        padding: "10px 12px", 
                        cursor: "pointer", 
                        borderBottom: `1px solid #e9ecef`,
                        backgroundColor: '#fff',
                        borderRadius: '6px',
                        marginBottom: '8px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                      }}>
                        <img src={product?.image?.[0]?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${product.image[0].url}` : product?.image?.[0]?.url} alt={product.name} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6, border: `1px solid #eee` }} />
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontWeight: 600, color: '#333' }}>{product.name}</p>
                          <p style={{ margin: 0, color: '#007bff', fontWeight: 500, fontSize: 14 }}>{product.price?.toLocaleString("vi-VN")}đ</p>
                        </div>
                        <Checkbox
                          checked={selectedProducts.includes(product._id)}
                          onChange={() => handleSelectProduct(product._id)}
                          style={{ transform: 'scale(1.2)' }}
                        />
                      </label>
                    ))
                  ) : (
                    <div style={{ padding: "20px", color: "#999", textAlign: "center" }}>
                      Đang tải sản phẩm...
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 32 }}>
                <Button 
                  onClick={() => setIsOpen(false)}
                  size="large"
                >
                  Hủy
                </Button>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  size="large"
                  style={{ padding: '0 32px' }}
                >
                  Tạo Sự Kiện
                </Button>
              </div>
            </form>
          </div>
        </Modal>

        {/* Modal Update */}
        <Modal
          title={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>Cập Nhật Sự Kiện</span>}
          open={isOpenUpdate}
          onCancel={() => setIsOpenUpdate(false)}
          footer={null}
          width={850}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            {valueUpdated && (
              <form onSubmit={handleSubmit(onUpdate)}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Tên Sự Kiện *</label>
                  <Controller
                    name="name"
                    control={control}
                    defaultValue={valueUpdated.name}
                    rules={{ required: true }}
                    render={({ field }) => <Input {...field} size="large" />}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Mô Tả *</label>
                  <Controller
                    name="description"
                    control={control}
                    defaultValue={valueUpdated.description}
                    rules={{ required: true }}
                    render={({ field }) => <TextArea {...field} rows={4} />}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Ngày Bắt Đầu *</label>
                    <Controller
                      name="startDate"
                      control={control}
                      defaultValue={moment(valueUpdated.startDate).format("YYYY-MM-DDTHH:mm")}
                      rules={{ required: true }}
                      render={({ field }) => <Input type="datetime-local" {...field} size="large" />}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Ngày Kết Thúc *</label>
                    <Controller
                      name="endDate"
                      control={control}
                      defaultValue={moment(valueUpdated.endDate).format("YYYY-MM-DDTHH:mm")}
                      rules={{ required: true }}
                      render={({ field }) => <Input type="datetime-local" {...field} size="large" />}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Phần Trăm Giảm Giá (%) *</label>
                  <Controller
                    name="discountPercent"
                    control={control}
                    defaultValue={valueUpdated.discountPercent}
                    rules={{ required: true, min: 0, max: 100 }}
                    render={({ field }) => <InputNumber {...field} style={{ width: "100%" }} size="large" min={0} max={100} />}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Chọn Sản Phẩm * ({products?.length || 0} sản phẩm)</label>
                  <div style={{ 
                    maxHeight: 350, 
                    overflowY: "auto", 
                    backgroundColor: '#f8f9fa',
                    border: `1px solid #dee2e6`, 
                    borderRadius: '8px', 
                    padding: 12 
                  }}>
                    {products && products.length > 0 ? (
                      products.map((product) => (
                        <label key={product._id} style={{ 
                          display: "flex", 
                          alignItems: "center", 
                          gap: 12, 
                          padding: "10px 12px", 
                          cursor: "pointer", 
                          borderBottom: `1px solid #e9ecef`,
                          backgroundColor: '#fff',
                          borderRadius: '6px',
                          marginBottom: '8px',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }}>
                          <img src={product?.image?.[0]?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${product.image[0].url}` : product?.image?.[0]?.url} alt={product.name} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6, border: `1px solid #eee` }} />
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: 0, fontWeight: 600, color: '#333' }}>{product.name}</p>
                            <p style={{ margin: 0, color: '#007bff', fontWeight: 500, fontSize: 14 }}>{product.price?.toLocaleString("vi-VN")}đ</p>
                          </div>
                          <Checkbox
                            checked={selectedProducts.includes(product._id)}
                            onChange={() => handleSelectProduct(product._id)}
                            style={{ transform: 'scale(1.2)' }}
                          />
                        </label>
                      ))
                    ) : (
                      <div style={{ padding: "20px", color: "#999", textAlign: "center" }}>
                        Đang tải sản phẩm...
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 32 }}>
                  <Button 
                    onClick={() => setIsOpenUpdate(false)}
                    size="large"
                  >
                    Hủy
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    size="large"
                    style={{ padding: '0 32px' }}
                  >
                    Cập Nhật
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      </div>
    </LoadingItem>
  );
}

export default withBase(memo(AdminEvent));
