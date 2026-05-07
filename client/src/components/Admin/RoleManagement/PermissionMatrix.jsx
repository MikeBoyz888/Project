import React, { useState } from "react";
import { Button, Card, Checkbox, Collapse } from "antd";
import { 
    AiOutlinePlus, 
    AiOutlineEye, 
    AiOutlineEdit, 
    AiOutlineDelete, 
    AiOutlineCheck,
    AiOutlineCheckSquare
} from "react-icons/ai";
import { FaCog, FaToggleOn, FaChevronDown, FaChevronRight } from "react-icons/fa";
import { BsSquare } from "react-icons/bs";

const { Panel } = Collapse;


const PermissionMatrix = ({
    allPermissions,
    groupedPermissions,
    selectedPermissions,
    onChange,
}) => {
    const [expandedModules, setExpandedModules] = useState({});

    const toggleModule = (module) => {
        setExpandedModules((prev) => ({
            ...prev,
            [module]: !prev[module],
        }));
    };

    const handlePermissionToggle = (permissionId) => {
        const newSelected = selectedPermissions.includes(permissionId)
            ? selectedPermissions.filter((id) => id !== permissionId)
            : [...selectedPermissions, permissionId];
        onChange(newSelected);
    };

    const handleModuleToggle = (module) => {
        const modulePermissions = groupedPermissions[module] || [];
        const modulePermissionIds = modulePermissions.map((p) => p._id);

        const allSelected = modulePermissionIds.every((id) =>
            selectedPermissions.includes(id)
        );

        let newSelected;
        if (allSelected) {
            // Deselect all permissions in this module
            newSelected = selectedPermissions.filter(
                (id) => !modulePermissionIds.includes(id)
            );
        } else {
            // Select all permissions in this module
            const toAdd = modulePermissionIds.filter(
                (id) => !selectedPermissions.includes(id)
            );
            newSelected = [...selectedPermissions, ...toAdd];
        }
        onChange(newSelected);
    };

    const handleSelectAll = () => {
        if (selectedPermissions.length === allPermissions.length) {
            onChange([]);
        } else {
            onChange(allPermissions.map((p) => p._id));
        }
    };

    const isModuleFullySelected = (module) => {
        const modulePermissions = groupedPermissions[module] || [];
        return modulePermissions.every((p) => selectedPermissions.includes(p._id));
    };

    const isModulePartiallySelected = (module) => {
        const modulePermissions = groupedPermissions[module] || [];
        const selectedCount = modulePermissions.filter((p) =>
            selectedPermissions.includes(p._id)
        ).length;
        return selectedCount > 0 && selectedCount < modulePermissions.length;
    };

    const getModuleDisplayName = (module) => {
        const names = {
            products: "Sản phẩm",
            orders: "Đơn hàng",
            users: "Người dùng",
            categories: "Danh mục",
            blogs: "Blog",
            events: "Sự kiện",
            settings: "Cài đặt",
            loyalty: "Tích điểm",
            sliders: "Slider",
            promo_codes: "Mã giảm giá",
            roles: "Vai trò",
            permissions: "Quyền",
        };
        return names[module] || module;
    };

    const getActionIcon = (code) => {
        if (code.includes("create")) return <AiOutlinePlus />;
        if (code.includes("read") || code.includes("view")) return <AiOutlineEye />;
        if (code.includes("update")) return <AiOutlineEdit />;
        if (code.includes("delete")) return <AiOutlineDelete />;
        if (code.includes("manage")) return <FaCog />;
        if (code.includes("toggle")) return <FaToggleOn />;
        return <AiOutlineCheck />;
    };

    return (
        <div style={{ border: "1px solid #d9d9d9", borderRadius: 8, padding: 16, backgroundColor: "#fafafa" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid #d9d9d9" }}>
                <Button
                    type={selectedPermissions.length === allPermissions.length ? "default" : "primary"}
                    icon={selectedPermissions.length === allPermissions.length ? <AiOutlineCheckSquare /> : <BsSquare />}
                    onClick={handleSelectAll}
                >
                    {selectedPermissions.length === allPermissions.length
                        ? "Bỏ chọn tất cả"
                        : "Chọn tất cả"}
                </Button>
                <span style={{ fontSize: 14, color: "#595959" }}>
                    Đã chọn: {selectedPermissions.length}/{allPermissions.length}
                </span>
            </div>

            <div style={{ maxHeight: 500, overflowY: "auto" }}>
                {Object.keys(groupedPermissions).map((module) => {
                    const modulePermissions = groupedPermissions[module] || [];
                    const isExpanded = expandedModules[module] !== false;
                    const fullySelected = isModuleFullySelected(module);
                    const partiallySelected = isModulePartiallySelected(module);

                    return (
                        <div key={module} style={{ marginBottom: 12, backgroundColor: "#fff", borderRadius: 8, border: "1px solid #d9d9d9", overflow: "hidden" }}>
                            <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", backgroundColor: "#fafafa", cursor: "pointer", gap: 12 }}>
                                <Button
                                    type="text"
                                    size="small"
                                    icon={isExpanded ? <FaChevronDown /> : <FaChevronRight />}
                                    onClick={() => toggleModule(module)}
                                    style={{ padding: 0, minWidth: 24 }}
                                />

                                <Checkbox
                                    checked={fullySelected}
                                    indeterminate={partiallySelected}
                                    onChange={() => handleModuleToggle(module)}
                                >
                                    <span style={{ fontWeight: 600, fontSize: 14 }}>
                                        {getModuleDisplayName(module)}
                                    </span>
                                    <span style={{ marginLeft: 8, color: "#8c8c8c", fontSize: 13 }}>
                                        ({modulePermissions.filter(p => selectedPermissions.includes(p._id)).length}/{modulePermissions.length})
                                    </span>
                                </Checkbox>
                            </div>

                            {isExpanded && (
                                <div style={{ padding: 16, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 8 }}>
                                    {modulePermissions.map((permission) => (
                                        <div
                                            key={permission._id}
                                            style={{
                                                padding: "8px 12px",
                                                border: "1px solid #d9d9d9",
                                                borderRadius: 6,
                                                backgroundColor: selectedPermissions.includes(permission._id) ? "#e6f7ff" : "#fff",
                                                opacity: !permission.isActive ? 0.5 : 1,
                                                cursor: permission.isActive ? "pointer" : "not-allowed"
                                            }}
                                            onClick={() => permission.isActive && handlePermissionToggle(permission._id)}
                                        >
                                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                <Checkbox
                                                    checked={selectedPermissions.includes(permission._id)}
                                                    disabled={!permission.isActive}
                                                    onChange={() => handlePermissionToggle(permission._id)}
                                                />
                                                <span style={{ fontSize: 16, color: "#1890ff" }}>
                                                    {getActionIcon(permission.code)}
                                                </span>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 500, fontSize: 13 }}>{permission.name}</div>
                                                    <div style={{ fontSize: 11, color: "#8c8c8c", fontFamily: "monospace" }}>{permission.code}</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PermissionMatrix;
