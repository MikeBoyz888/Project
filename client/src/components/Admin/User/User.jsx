import React, { useEffect, useState } from "react";
import { Table, Button, Space, Tag, Modal, Select, Input, Form, Row, Col, Card, Statistic, Switch } from "antd";
import * as UserApi from "../../../api/user.js";
import * as RoleApi from "../../../api/role.js";
import { getUserStats } from "../../../api/stats.js";
import { AiOutlineDelete, AiOutlinePlus } from "react-icons/ai";
import { FaPencilAlt, FaUsers, FaUserShield, FaUserPlus, FaRegUser } from "react-icons/fa";
import { SearchOutlined } from "@ant-design/icons";
import Swal from "sweetalert2";
import { useSelector } from "react-redux";
import { hasPermission } from "../../../helper/roleHelper";
import { toast } from "react-toastify";
import { compressImage } from "../../../helper/imageUtils";

function User() {
  const [dataTable, setDataTable] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const { user } = useSelector((state) => state.user);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [stats, setStats] = useState({ totalUsers: 0, totalAdmins: 0, newMembers: 0 });

  const fetchStats = async () => {
    try {
      const res = await getUserStats();
      if (res?.success) {
        setStats(res.stats);
      }
    } catch (e) {
      console.log("Error fetching user stats", e);
    }
  };

  const getUsers = async (rolesList = roles) => {
    try {
      const res = await UserApi.getUsser();
      if (res.success) {
        const data = res?.users?.map((el, index) => {
          let userRoles = Array.isArray(el?.role) ? el.role : (el?.role ? [el.role] : []);
          let roleIds = userRoles.map(r => typeof r === 'string' ? r : r?._id);
          let roleNames = userRoles.map(r => {
            if (typeof r === 'object' && r?.name) return r.name;
            return rolesList.find(rl => rl._id === (typeof r === 'string' ? r : r?._id))?.name || "Chưa có";
          });

          return {
            key: el?._id,
            id: el?._id,
            stt: index + 1,
            name: el?.name,
            email: el?.email,
            phone: el?.phone,
            address: el?.address,
            avatar: el?.avatar,
            roles: roleNames, // array of names
            roleIds: roleIds, // array of ids
            isBlocked: el?.isBlocked || false,
          };
        });

        setDataTable(data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const getRolesList = async () => {
    try {
      const res = await RoleApi.getRoles();
      if (res.success) {
        setRoles(res.data);
        return res.data;
      }
    } catch (err) {
      console.log(err);
      return [];
    }
  };

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      width: 80,
    },
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
      width: 180,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      ellipsis: true,
    },
    {
      title: "Điện thoại",
      dataIndex: "phone",
      key: "phone",
      width: 150,
    },
    {
      title: "Trạng thái",
      dataIndex: "isBlocked",
      key: "isBlocked",
      render: (isBlocked, record) => (
        <Switch
          checked={!isBlocked}
          checkedChildren="Hoạt động"
          unCheckedChildren="Đã khóa"
          onChange={(checked) => handleToggleBlock(record, !checked)}
          disabled={record.role === "Admin"}
        />
      ),
    },
    {
      title: "Vai trò",
      dataIndex: "roles",
      key: "roles",
      width: 150,
      render: (roles) => (
        <Space wrap>
          {Array.isArray(roles) && roles.length > 0 ? (
            roles.map((r, i) => (
              <Tag key={i} color={r === "Admin" ? "red" : "blue"}>{r}</Tag>
            ))
          ) : (
            <Tag color="default">Chưa có</Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<FaPencilAlt />}
            onClick={() => handleEdit(record)}
            title="Chỉnh sửa vai trò"
          />
          {record.role !== "Admin" && (
            <Button
              danger
              icon={<AiOutlineDelete />}
              onClick={() => handleDelete(record)}
              title="Xóa người dùng"
            />
          )}
        </Space>
      ),
    },
  ];

  const handleToggleBlock = async (record, isBlocked) => {
    try {
      const res = await UserApi.updateUser(record.id, { isBlocked });
      if (res.success) {
        toast.success(`Đã ${isBlocked ? 'khóa' : 'mở khóa'} tài khoản ${record.name}`);
        getUsers();
      } else {
        toast.error(res.mes || "Có lỗi xảy ra");
      }
    } catch (err) {
      toast.error(err?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };

  const handleEdit = (record) => {
    setSelectedUser({
      id: record.id,
      name: record.name,
      currentRoleIds: record.roleIds,
      phone: record.phone,
      address: record.address,
      email: record.email,
      avatar: record.avatar,
    });
    editForm.setFieldsValue({
      name: record.name,
      phone: record.phone,
      address: record.address,
      email: record.email,
      avatar: record.avatar,
      roles: record.roleIds,
    });
    setShowEditModal(true);
  };

  const handleCreateUser = async (values) => {
    try {
      const res = await UserApi.register(values);
      if (res.success) {
        toast.success("Tạo người dùng thành công");
        setShowCreateModal(false);
        createForm.resetFields();
        getUsers();
      } else {
        toast.error(res.mes || "Có lỗi xảy ra");
      }
    } catch (err) {
      toast.error(err?.response?.data?.mes || "Có lỗi xảy ra khi tạo người dùng");
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, "avatar");
      editForm.setFieldsValue({ avatar: compressed });
      setSelectedUser(prev => ({ ...prev, avatar: compressed }));
    } catch (err) {
      toast.error("Không thể xử lý ảnh: " + err.message);
    }
  };

  const handleUpdateInfo = async (values) => {
    try {
      const updateData = {
        name: values.name,
        phone: values.phone,
        address: values.address,
        email: values.email,
        avatar: values.avatar,
        roles: values.roles,
      };
      const res = await UserApi.updateUser(selectedUser.id, updateData);

      if (res.success) {
        toast.success("Cập nhật thông tin người dùng thành công");
        setShowEditModal(false);
        getUsers();
      } else {
        toast.error("Vài cập nhật bị lỗi");
      }
    } catch (err) {
      toast.error(err?.response?.data?.mes || "Có lỗi xảy ra khi cập nhật");
    }
  };

  const handleDelete = async (record) => {
    try {
      const { id } = record;
      Swal.fire({
        title: "Bạn có muốn xóa người dùng này?",
        text: "Hành động này không thể hoàn tác",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Xóa",
        cancelButtonText: "Hủy",
        confirmButtonColor: "#ff9921",
        cancelButtonColor: "#888",
        background: "#2A2A2B",
        color: "#ffffff",
        customClass: {
          title: "swal-title",
          htmlContainer: "swal-text",
          confirmButton: "swal-btn-confirm",
          cancelButton: "swal-btn-cancel",
        },
      }).then(async (result) => {
        if (result.isConfirmed) {
          const res = await UserApi.deleteUser(id);
          if (res.success) {
            Swal.fire({
              title: "Đã xóa!",
              text: "Người dùng đã được xóa thành công",
              icon: "success",
              confirmButtonColor: "#ff9921",
              background: "#2A2A2B",
              color: "#ffffff",
            });
            getUsers();
          }
        }
      });
    } catch (err) {
      Swal.fire({
        title: "Lỗi!",
        text: "Có lỗi xảy ra khi xóa người dùng",
        icon: "error",
        confirmButtonColor: "#ff9921",
        background: "#2A2A2B",
        color: "#ffffff",
      });
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      const rolesList = await getRolesList();
      await getUsers(rolesList);
      await fetchStats();
    };
    fetchData();
  }, []);

  const filteredData = dataTable.filter(item => {
    const matchText = !searchText ||
      item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.phone?.includes(searchText);
    const matchRole = !filterRole || item.role === filterRole;
    return matchText && matchRole;
  });

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Tất cả người dùng</h2>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Tổng Số Người Dùng"
              value={stats.totalUsers}
              prefix={<FaUsers style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Quản Trị Viên (Admin)"
              value={stats.totalAdmins}
              prefix={<FaUserShield style={{ color: '#cf1322' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Thành Viên Mới (Tháng này)"
              value={stats.newMembers}
              prefix={<FaUserPlus style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Input
              placeholder="Tìm kiếm theo tên, email, sđt..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              prefix={<SearchOutlined />}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Select
              placeholder="Lọc theo vai trò"
              value={filterRole || undefined}
              onChange={(value) => setFilterRole(value || "")}
              style={{ width: "100%" }}
              allowClear
            >
              <Select.Option value="">Tất cả vai trò</Select.Option>
              {roles?.map((r) => (
                <Select.Option value={r.name} key={r._id}>{r.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={24} lg={8}>
            <Space>
              {hasPermission(user, "users.create") && (
                <Button type="primary" icon={<AiOutlinePlus />} onClick={() => setShowCreateModal(true)}>
                  Tạo mới
                </Button>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      <Table
        columns={columns}
        dataSource={filteredData}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="Cập nhật thông tin người dùng"
        open={showEditModal}
        onCancel={() => setShowEditModal(false)}
        footer={null}
        width={500}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleUpdateInfo}
        >
          <Form.Item
            name="name"
            label="Họ tên"
            rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
          >
            <Input placeholder="Nhập họ tên" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Số điện thoại"
          >
            <Input placeholder="Nhập số điện thoại" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: "Vui lòng nhập email!", type: "email" }]}
          >
            <Input placeholder="Nhập email" />
          </Form.Item>
          <Form.Item
            name="address"
            label="Địa chỉ"
          >
            <Input placeholder="Nhập địa chỉ" />
          </Form.Item>
          <Form.Item label="Ảnh đại diện" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {selectedUser?.avatar ? (
                <img src={selectedUser.avatar} alt="Avatar" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "1px solid #d9d9d9" }} />
              ) : (
                <div style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: "#f0f0f0", display: "flex", justifyContent: "center", alignItems: "center", border: "1px solid #d9d9d9" }}>
                  <FaRegUser size={24} color="#888" />
                </div>
              )}
              <div style={{ position: "relative", overflow: "hidden", display: "inline-block" }}>
                <Button>Chọn ảnh từ máy</Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0, cursor: "pointer", width: "100%" }}
                />
              </div>
            </div>
          </Form.Item>
          <Form.Item name="avatar" hidden>
            <Input />
          </Form.Item>
          <Form.Item
            name="roles"
            label="Phân quyền vai trò"
          >
            <Select mode="multiple" placeholder="Chọn vai trò">
              {roles?.map((r) => (
                <Select.Option value={r._id} key={r._id}>{r.name} - {r.description}</Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ width: "100%", height: 40 }}>
              Lưu thay đổi
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Tạo mới người dùng"
        open={showCreateModal}
        onCancel={() => {
          setShowCreateModal(false);
          createForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreateUser}
        >
          <Form.Item
            label="Họ và tên"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập họ và tên!" }]}
          >
            <Input placeholder="Nhập họ và tên" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email!" },
              { type: "email", message: "Email không hợp lệ!" }
            ]}
          >
            <Input placeholder="Nhập email" />
          </Form.Item>
          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
          >
            <Input.Password placeholder="Nhập mật khẩu" />
          </Form.Item>
          <Form.Item style={{ display: "flex", justifyContent: "flex-end", marginBottom: 0 }}>
            <Space>
              <Button onClick={() => {
                setShowCreateModal(false);
                createForm.resetFields();
              }}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                Tạo mới
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default User;
