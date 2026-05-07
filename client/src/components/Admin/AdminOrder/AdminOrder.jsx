import React, { memo, useEffect, useState } from "react";
import { Table, Button, Select, Tag, Input, Modal, Row, Col, Card, Statistic } from "antd";
import { AiOutlineDelete } from "react-icons/ai";
import { FaShoppingCart, FaCheckCircle, FaMoneyBillWave } from "react-icons/fa";
import LoadingItem from "../../Loading/LoadingItem";
import { deleteOrder, getOrders, updateStatusOrder } from "../../../api/order";
import { getOrderStats } from "../../../api/stats";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { formatNumber } from "../../../helper/format";
import { fetchProduct } from "../../../redux/slice/productSlice";
import withBase from "../../../hocs/withBase";
import socketIOClient from "socket.io-client";
import moment from "moment";

const { Option } = Select;
function AdminOrder({ dispatch }) {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [panigate, setPanigate] = useState(10);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState(null);
  const [stats, setStats] = useState({ totalOrders: 0, successfulOrders: 0, totalRevenue: 0 });

  const fetchStats = async () => {
    try {
      const res = await getOrderStats();
      if (res?.success) setStats(res.stats);
    } catch (e) {
      console.log(e);
    }
  };

  const ENDPOINT = process.env.REACT_APP_SOCKET_URL;
  const socketIo = socketIOClient(ENDPOINT, {
    transport: ["websocket"],
    withCredentials: true,
  });
  const fetchData = async () => {
    try {
      const res = await getOrders(page, { search, status: statusFilter, payments: paymentFilter });
      setPanigate(res?.totalPages || 1);
      if (res?.success) {
        const processedData =
          res?.orders?.map((item) => ({
            key: item._id,
            id: item._id,
            name: item.user?.name ?? "",
            phone: item.user?.phone ?? "",
            address: item.user?.address ?? "",
            price: parseFloat(item.finalPrice || item.totalPrice) ?? 0,
            totalPrice: parseFloat(item.totalPrice) ?? 0,
            discountAmount: parseFloat(item.discountAmount) ?? 0,
            promoCode: item.promoCode ?? null,
            payments: item.payments ?? "",
            status: item.status ?? "Unknown",
            product: item.products ?? [],
            createdAt: item.createdAt,
          })) ?? [];

        setData(processedData);
      }
    } catch (e) {
      console.error("Error fetching orders:", e);
    }
  };
  useEffect(() => {
    fetchData();
  }, [page, search, statusFilter, paymentFilter]);

  useEffect(() => {
    fetchStats();
  }, []);

  const columns = [
    {
      title: "Mã đơn",
      dataIndex: "id",
      key: "id",
      width: 100,
      render: (id) => id?.slice(0, 8),
    },
    {
      title: "Tên khách",
      dataIndex: "name",
      key: "name",
      width: 150,
    },
    {
      title: "Điện thoại",
      dataIndex: "phone",
      key: "phone",
      width: 120,
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
      width: 200,
      ellipsis: true,
    },
    {
      title: "Sản phẩm",
      dataIndex: "product",
      key: "product",
      width: 300,
      render: (products) => (
        <div>
          {products?.map((item, index) => (
            <div key={index} style={{ marginBottom: "8px" }}>
              <div><strong>{item?.product?.name}</strong></div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                SL: {item?.quantity} | Màu: {item?.color}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      width: 150,
      render: (_, record) => (
        <div>
          {record.discountAmount > 0 && (
            <div style={{ color: "#bbb", textDecoration: "line-through", fontSize: "12px" }}>
              {formatNumber(record.totalPrice)}
            </div>
          )}
          <div style={{ fontWeight: "700", color: "#ff9921" }}>
            {formatNumber(record.price)}
          </div>
          {record.discountAmount > 0 && (
            <div style={{ color: "#28a745", fontSize: "11px" }}>
              Giảm: -{formatNumber(record.discountAmount)}
              {record.promoCode && <div>Mã: {record.promoCode}</div>}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "payments",
      key: "payments",
      width: 100,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 180,
      render: (status, record) => {
        if (status === "Đã hủy" || status === "Đã giao") {
          return (
            <Tag color={status === "Đã giao" ? "green" : "red"}>
              {status}
            </Tag>
          );
        }
        
        let options = [status];
        if (status === "Chờ xử lý") options.push("Đã xác nhận");
        if (status === "Đã xác nhận") options.push("Đã chuyển hàng");
        if (status === "Đã chuyển hàng") options.push("Đã giao");
        if (status !== "Đã giao" && status !== "Đã hủy") options.push("Đã hủy");
        
        return (
          <Select
            value={status}
            onChange={(value) => handleStatusChange({ target: { value } }, record)}
            style={{ width: "100%" }}
          >
            {options.map((opt) => (
              <Option key={opt} value={opt}>{opt}</Option>
            ))}
          </Select>
        );
      },
    },
    {
      title: "Ngày đặt",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 120,
      render: (date) => moment(date).format("DD/MM/YYYY"),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 80,
      render: (_, record) => (
        <Button
          danger
          icon={<AiOutlineDelete />}
          onClick={() => handleDelete(record)}
        />
      ),
    },
  ];
  const handleStatusChange = async (e, record) => {
    try {
      const value = e.target.value;
      const { id } = record;
      
      if (value === "Đã hủy") {
        setSelectedOrderForCancel(id);
        setCancelReason("");
        setCancelModalVisible(true);
        return;
      }

      setLoading(true);
      const res = await updateStatusOrder(id, { status: value });
      setLoading(false);
      if (res?.success) {
        toast.success("Cập nhật trạng thái thành công");
        socketIo.emit("addproduct", id);
        fetchData();
        dispatch(fetchProduct());
      }
    } catch (e) {
      setLoading(false);
      console.log(e);
    }
  };
  const submitCancelOrder = async () => {
    if (!cancelReason.trim()) return toast.warning("Vui lòng nhập lý do hủy");
    setLoading(true);
    setCancelModalVisible(false);
    try {
      const res = await updateStatusOrder(selectedOrderForCancel, { status: "Đã hủy", cancelReason: cancelReason });
      if (res?.success) {
        toast.success("Đã hủy đơn hàng thành công");
        socketIo.emit("addproduct", selectedOrderForCancel);
        fetchData();
        dispatch(fetchProduct());
      }
    } catch (e) {
      console.log(e);
    }
    setLoading(false);
  };

  const handleDelete = async (record) => {
    try {
      const { id } = record;
      if (record?.payments === "online" && record?.status === "Chờ xử lý")
        return toast.warning("Bạn không thể xóa đơn hàng này");
      Swal.fire({
        title: "Bạn có muốn xóa đơn hàng này?",
        showCancelButton: true,
        confirmButtonText: "Xóa",
      }).then(async (result) => {
        if (result.isConfirmed) {
          setLoading(true);
          const res = await deleteOrder(id);
          setLoading(false);
          if (res?.success) {
            toast.success(res?.mes);
            fetchData();
            Swal.fire("Đã xóa!", "", "Thành công");
          }
        }
      });
    } catch (e) {}
  };
  return (
    <div>
      <LoadingItem isLoading={loading}>
        <div>
          <h2 style={{ marginBottom: 16 }}>Danh sách đơn hàng</h2>

          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic 
                  title="Tổng Số Đơn Hàng" 
                  value={stats.totalOrders} 
                  prefix={<FaShoppingCart style={{ color: '#1890ff' }} />} 
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic 
                  title="Đơn Thành Công" 
                  value={stats.successfulOrders} 
                  prefix={<FaCheckCircle style={{ color: '#52c41a' }} />} 
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic 
                  title="Tổng Doanh Thu" 
                  value={stats.totalRevenue} 
                  prefix={<FaMoneyBillWave style={{ color: '#cf1322' }} />} 
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' đ'}
                />
              </Card>
            </Col>
          </Row>

          <Card style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <Input.Search
              placeholder="Tìm kiếm mã đơn, tên, sđt, email"
              allowClear
              onSearch={(value) => { setSearch(value); setPage(1); }}
              style={{ width: 300 }}
            />
            <Select
              allowClear
              placeholder="Trạng thái"
              style={{ width: 150 }}
              onChange={(value) => { setStatusFilter(value); setPage(1); }}
            >
              <Option value="Chờ xử lý">Chờ xử lý</Option>
              <Option value="Đã xác nhận">Đã xác nhận</Option>
              <Option value="Đã chuyển hàng">Đã chuyển hàng</Option>
              <Option value="Đã giao">Đã giao</Option>
              <Option value="Đã hủy">Đã hủy</Option>
            </Select>
            <Select
              allowClear
              placeholder="Phương thức TT"
              style={{ width: 150 }}
              onChange={(value) => { setPaymentFilter(value); setPage(1); }}
            >
              <Option value="cod">COD</Option>
              <Option value="online">Online</Option>
            </Select>
          </div>
          </Card>
          
          <Modal
            title="Lý do hủy đơn hàng"
            open={cancelModalVisible}
            onOk={submitCancelOrder}
            onCancel={() => setCancelModalVisible(false)}
            okText="Xác nhận hủy"
            cancelText="Đóng"
            okButtonProps={{ danger: true }}
          >
            <Input.TextArea
              rows={4}
              placeholder="Nhập lý do hủy đơn hàng (tối đa 200 ký tự)..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              maxLength={200}
            />
          </Modal>
          <Table
            columns={columns}
            dataSource={data || []}
            pagination={{
              current: page,
              total: panigate * 10,
              pageSize: 10,
              onChange: setPage,
              showTotal: (total) => `Tổng: ${total} đơn hàng`,
            }}
            scroll={{ x: 1600 }}
          />
        </div>
      </LoadingItem>
    </div>
  );
}

export default withBase(memo(AdminOrder));
