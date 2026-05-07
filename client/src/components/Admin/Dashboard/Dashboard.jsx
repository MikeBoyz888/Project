import React, { useEffect, useState } from "react";
import { Card, Row, Col, Statistic } from "antd";
import { getOrderDasboard } from "../../../api/order";
import PeiChard from "./Chart/PeiChard";
import BarChartNoPadding from "./Chart/BarChartNoPadding";
import LineChartOrders from "./Chart/LineChartOrders";
import PaymentMethodChart from "./Chart/PaymentMethodChart";
import RevenueByStatus from "./Chart/RevenueByStatus";
import { formatNumber, totalPrice } from "../../../helper/format";

function Dashboard() {
  const [data, setData] = useState([]);
  const fetchData = async () => {
    try {
      const res = await getOrderDasboard();
      if (res?.success) {
        const processedData =
          res?.orders?.map((item) => ({
            id: item._id,
            price: item.totalPrice ?? 0,
            payments: item.payments ?? [],
            status: item.status ?? "Unknown",
            product: item.products ?? [],
          })) ?? [];

        setData(processedData);
      }
    } catch (e) {}
  };
  const total = totalPrice(data);
  const totalOrders = data.length;
  const statusCounts = data.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, marginBottom: 8 }}>Bảng điều khiển</h1>
        <p style={{ color: "#888", margin: 0 }}>Tổng quan về hoạt động bán hàng</p>
      </div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic 
              title="Tổng doanh thu" 
              value={total} 
              prefix="💰" 
              formatter={(value) => `${value.toLocaleString('vi-VN')} đ`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng đơn hàng" value={totalOrders} prefix="📦" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Đơn hoàn thành" value={statusCounts["Đã giao"] || statusCounts["Completed"] || 0} prefix="✅" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Đơn chờ xử lý" value={statusCounts["Chờ xác nhận"] || statusCounts["Pending"] || 0} prefix="⏳" />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Phân bổ trạng thái đơn hàng">
            <PeiChard data={data} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Doanh thu theo tuần">
            <BarChartNoPadding data={data} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Xu hướng đơn hàng theo ngày">
            <LineChartOrders data={data} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Phương thức thanh toán">
            <PaymentMethodChart data={data} />
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="Doanh thu theo trạng thái đơn hàng">
            <RevenueByStatus data={data} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;
