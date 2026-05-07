import React, { useState, useEffect } from "react";
import { Table, Button, Space, Tag, Modal as AntModal, Input } from "antd";
import { getRoles, getRole, createRole, updateRole, deleteRole } from "../../../api/role";
import { getPermissions } from "../../../api/permission";
import { FaPencilAlt } from "react-icons/fa";
import { AiOutlineDelete } from "react-icons/ai";
import { CiCirclePlus } from "react-icons/ci";
import PermissionMatrix from "./PermissionMatrix";


const { Search } = Input;

const RoleManagement = () => {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState({ all: [], grouped: {} });
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        code: "",
        description: "",
        permissions: [],
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchRoles();
        fetchPermissions();
    }, []);

    const fetchRoles = async () => {
        try {
            setLoading(true);
            const response = await getRoles();
            if (response.success) {
                setRoles(response.data);
            }
        } catch (err) {
            setError("Lỗi khi tải danh sách vai trò");
        } finally {
            setLoading(false);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await getPermissions();
            if (response.success) {
                setPermissions(response.data);
            }
        } catch (err) {
            console.error("Error fetching permissions:", err);
        }
    };

    const handleOpenModal = (role = null) => {
        if (role) {
            setEditingRole(role);
            setFormData({
                name: role.name,
                code: role.code,
                description: role.description || "",
                permissions: role.permissions.map((p) => p._id),
            });
        } else {
            setEditingRole(null);
            setFormData({
                name: "",
                code: "",
                description: "",
                permissions: [],
            });
        }
        setShowModal(true);
        setError("");
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingRole(null);
        setFormData({
            name: "",
            code: "",
            description: "",
            permissions: [],
        });
        setError("");
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handlePermissionChange = (selectedPermissions) => {
        setFormData((prev) => ({ ...prev, permissions: selectedPermissions }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            if (editingRole) {
                const response = await updateRole(editingRole._id, formData);
                if (response.success) {
                    setSuccess("Cập nhật vai trò thành công!");
                    fetchRoles();
                    handleCloseModal();
                } else {
                    setError(response.mes || "Lỗi khi cập nhật vai trò");
                }
            } else {
                const response = await createRole(formData);
                if (response.success) {
                    setSuccess("Tạo vai trò thành công!");
                    fetchRoles();
                    handleCloseModal();
                } else {
                    setError(response.mes || "Lỗi khi tạo vai trò");
                }
            }
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            setError(err.mes || "Đã xảy ra lỗi");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (role) => {
        if (role.isSystemRole) {
            setError("Không thể xóa vai trò hệ thống");
            setTimeout(() => setError(""), 3000);
            return;
        }

        AntModal.confirm({
            title: `Bạn có chắc muốn xóa vai trò "${role.name}"?`,
            onOk: async () => {
                try {
                    setLoading(true);
                    const response = await deleteRole(role._id);
                    if (response.success) {
                        setSuccess("Xóa vai trò thành công!");
                        fetchRoles();
                        setTimeout(() => setSuccess(""), 3000);
                    } else {
                        setError(response.mes || "Lỗi khi xóa vai trò");
                        setTimeout(() => setError(""), 3000);
                    }
                } catch (err) {
                    setError(err.mes || "Đã xảy ra lỗi");
                    setTimeout(() => setError(""), 3000);
                } finally {
                    setLoading(false);
                }
            },
        });
    };

    const filteredRoles = roles.filter((role) =>
        role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        role.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (role.description && role.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <h1 style={{ margin: 0 }}>Quản lý vai trò</h1>
                <Button type="primary" icon={<CiCirclePlus size={20} />} onClick={() => handleOpenModal()}>
                    Tạo vai trò mới
                </Button>
            </div>

            {error && <div style={{ padding: 12, marginBottom: 16, backgroundColor: "#fff1f0", border: "1px solid #ffccc7", borderRadius: 4, color: "#cf1322" }}>{error}</div>}
            {success && <div style={{ padding: 12, marginBottom: 16, backgroundColor: "#f6ffed", border: "1px solid #b7eb8f", borderRadius: 4, color: "#52c41a" }}>{success}</div>}

            <Search
                placeholder="Tìm kiếm vai trò..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: 300, marginBottom: 16 }}
            />

            <Table
                loading={loading && !showModal}
                dataSource={filteredRoles?.map(role => ({ ...role, key: role._id }))}
                pagination={{ pageSize: 10 }}
                scroll={{ x: 1000 }}
                columns={[
                    {
                        title: "Tên vai trò",
                        dataIndex: "name",
                        key: "name",
                        render: (name) => <strong>{name}</strong>,
                    },
                    {
                        title: "Mã vai trò",
                        dataIndex: "code",
                        key: "code",
                        render: (code) => <code>{code}</code>,
                    },
                    {
                        title: "Mô tả",
                        dataIndex: "description",
                        key: "description",
                        render: (desc) => desc || "-",
                    },
                    {
                        title: "Số quyền",
                        dataIndex: "permissions",
                        key: "permissions",
                        width: 120,
                        render: (permissions) => `${permissions?.length || 0} quyền`,
                    },
                    {
                        title: "Loại",
                        dataIndex: "isSystemRole",
                        key: "isSystemRole",
                        width: 120,
                        render: (isSystemRole) => (
                            <Tag color={isSystemRole ? "orange" : "blue"}>
                                {isSystemRole ? "Hệ thống" : "Tùy chỉnh"}
                            </Tag>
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
                                    onClick={() => handleOpenModal(record)}
                                    title="Chỉnh sửa"
                                />
                                <Button
                                    danger
                                    icon={<AiOutlineDelete />}
                                    onClick={() => handleDelete(record)}
                                    disabled={record.isSystemRole}
                                    title={record.isSystemRole ? "Không thể xóa vai trò hệ thống" : "Xóa"}
                                />
                            </Space>
                        ),
                    },
                ]}
            />

            <AntModal
                title={editingRole ? "Chỉnh sửa vai trò" : "Tạo vai trò mới"}
                open={showModal}
                onCancel={handleCloseModal}
                footer={null}
                width={800}
            >
                <form onSubmit={handleSubmit}>
                    {error && <div style={{ padding: 12, marginBottom: 16, backgroundColor: "#fff1f0", border: "1px solid #ffccc7", borderRadius: 4, color: "#cf1322" }}>{error}</div>}

                    <div style={{ marginBottom: 16 }}>
                        <label htmlFor="name" style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>
                            Tên vai trò <span style={{ color: "#ff4d4f" }}>*</span>
                        </label>
                        <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="VD: Quản lý kho"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: 16 }}>
                        <label htmlFor="code" style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>
                            Mã vai trò <span style={{ color: "#ff4d4f" }}>*</span>
                        </label>
                        <Input
                            id="code"
                            name="code"
                            value={formData.code}
                            onChange={handleInputChange}
                            placeholder="VD: warehouse_manager"
                            required
                            disabled={editingRole?.isSystemRole}
                        />
                        <small style={{ color: "#8c8c8c", fontSize: 12 }}>
                            Chỉ dùng chữ thường, số và gạch dưới
                        </small>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                        <label htmlFor="description" style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Mô tả</label>
                        <Input.TextArea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Mô tả vai trò..."
                            rows={3}
                        />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>
                            Quyền <span style={{ color: "#ff4d4f" }}>*</span>
                        </label>
                        <PermissionMatrix
                            allPermissions={permissions.all}
                            groupedPermissions={permissions.grouped}
                            selectedPermissions={formData.permissions}
                            onChange={handlePermissionChange}
                        />
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <Button onClick={handleCloseModal}>
                            Hủy
                        </Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            {editingRole ? "Cập nhật" : "Tạo vai trò"}
                        </Button>
                    </div>
                </form>
            </AntModal>
        </div>
    );
};

export default RoleManagement;
