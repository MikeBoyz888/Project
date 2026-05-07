import React, { memo, useState } from "react";
import { useSelector } from "react-redux";
import { Table, Button, Space, Image, Modal, Input, Upload } from "antd";
import { FaPencilAlt } from "react-icons/fa";
import { AiOutlineDelete } from "react-icons/ai";
import { UploadOutlined } from "@ant-design/icons";
import Swal from "sweetalert2";
import * as categoryApi from "../../../api/category";
import { CiCirclePlus } from "react-icons/ci";
import { useForm, Controller } from "react-hook-form";
import { toast } from "react-toastify";
import withBase from "../../../hocs/withBase";
import { fetchCategory } from "../../../redux/slice/categorySlice";
import LoadingItem from "../../Loading/LoadingItem";
import { compressImage } from "../../../helper/imageUtils";
function AdminCategory({ dispatch }) {
  const { data } = useSelector((state) => state.category);
  const [isOpen, setisOpen] = useState(false);
  const [isOpenUpdate, setisOpenUpdate] = useState(false);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [valueUpdated, setValueUpdated] = useState(null);
  const {
    register,
    formState: { errors },
    handleSubmit,
    setValue,
    reset,
    control,
  } = useForm();
  const columns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      ellipsis: true,
      width: 150,
    },
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
      width: 250,
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
      ellipsis: true,
      render: (slug) => <code>{slug || "—"}</code>,
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (image) => (
        <Image
          src={image?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${image.url}` : image?.url}
          alt="Category"
          width={60}
          height={60}
          style={{ objectFit: "cover" }}
        />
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
            onClick={() => handleOpenEdit(record)}
            title="Chỉnh sửa danh mục"
          />
          <Button
            danger
            icon={<AiOutlineDelete />}
            onClick={() => handleDelete(record)}
            title="Xóa danh mục"
          />
        </Space>
      ),
    },
  ];

  const handleDelete = async (record) => {
    try {
      const { _id } = record;
      Swal.fire({
        title: "Bạn có muốn xóa danh mục này?",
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
          setLoading(true);
          const res = await categoryApi.deleteCategory(_id);
          setLoading(false);
          if (res?.success) {
            toast.success(res?.mes);
            dispatch(fetchCategory());
            Swal.fire({
              title: "Đã xóa!",
              text: "Danh mục đã được xóa thành công",
              icon: "success",
              confirmButtonColor: "#ff9921",
              background: "#2A2A2B",
              color: "#ffffff",
            });
          }
        }
      });
    } catch (err) {
      setLoading(false);
      Swal.fire({
        title: "Lỗi!",
        text: "Có lỗi xảy ra khi xóa danh mục",
        icon: "error",
        confirmButtonColor: "#ff9921",
        background: "#2A2A2B",
        color: "#ffffff",
      });
    }
  };

  const handleImg = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, "thumbnail");
      setImage(compressed);
    } catch (err) {
      toast.error("Không thể xử lý ảnh: " + err.message);
    }
  };
  const onCreate = async (res) => {
    try {
      if (!image) return toast.warning("Ảnh không được để trống");
      const data = { name: res?.name, image: image };
      setLoading(true);

      const response = await categoryApi.createCategory(data);
      setLoading(false);

      if (response?.success) {
        setImage(null);
        reset();
        dispatch(fetchCategory());
        setisOpen(false);
      }
    } catch (e) {
      setLoading(false);
      console.log(e);
    }
  };
  const handleOpenEdit = (record) => {
    setImage(null);
    setValueUpdated(record);
    setValue("name", record?.name);
    setisOpenUpdate(true);
  };
  
  const handleCloseCreate = () => {
    setisOpen(false);
    setImage(null);
    reset();
  };

  const handleCloseUpdate = () => {
    setisOpenUpdate(false);
    setImage(null);
    reset();
  };
  const handleUpdate = async (res) => {
    try {
      const data = {
        name: res?.name,
        image: image ? image : valueUpdated?.image?.url,
      };
      const id = valueUpdated?._id;
      setLoading(true);
      const response = await categoryApi.updateCategory(id, data);
      setLoading(false);
      if (response.success) {
        toast.success("Cập nhật danh mục thành công");
        dispatch(fetchCategory());
        reset();
        setisOpenUpdate(false);
      }
    } catch (e) {
      setLoading(false);
      console.log(e);
    }
  };
  return (
    <LoadingItem isLoading={loading}>
      <div>
        <div style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<CiCirclePlus size={20} />} onClick={() => setisOpen(true)} size="large">
            Tạo mới
          </Button>
        </div>
        <h2 style={{ marginBottom: 16 }}>Danh mục sản phẩm</h2>
        <Table
          columns={columns}
          dataSource={data?.map(item => ({ ...item, key: item._id })) || []}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 900 }}
        />
        <Modal
          title="Tạo Danh Mục Mới"
          open={isOpen}
          onCancel={handleCloseCreate}
          footer={null}
          width={600}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            <form onSubmit={handleSubmit(onCreate)}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Tên danh mục</label>
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      placeholder="Nhập tên danh mục"
                      type="text"
                      id="name"
                    />
                  )}
                />
                {errors?.name && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Tên danh mục không được bỏ trống</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="image" style={{ display: "block", marginBottom: 8 }}>Ảnh</label>
                <Upload
                  accept="image/*"
                  beforeUpload={async (file) => {
                    try {
                      const compressed = await compressImage(file, "thumbnail");
                      setImage(compressed);
                    } catch (err) {
                      toast.error("Không thể xử lý ảnh: " + err.message);
                    }
                    return false;
                  }}
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
                </Upload>
                {image && (
                  <img
                    src={image}
                    alt="preview"
                    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6, marginTop: 8 }}
                  />
                )}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Button onClick={handleCloseCreate}>Hủy</Button>
                <Button type="primary" htmlType="submit">Tạo mới</Button>
              </div>
            </form>
          </div>
        </Modal>
        <Modal
          title="Cập Nhật Danh Mục"
          open={isOpenUpdate}
          onCancel={handleCloseUpdate}
          footer={null}
          width={600}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            <form onSubmit={handleSubmit(handleUpdate)}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Tên danh mục</label>
                <Input
                  placeholder="Nhập tên danh mục"
                  type="text"
                  id="name"
                  {...register("name", { required: true })}
                />
                {errors?.name && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Tên danh mục không được bỏ trống</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="image" style={{ display: "block", marginBottom: 8 }}>Ảnh</label>
                <Upload
                  accept="image/*"
                  beforeUpload={async (file) => {
                    try {
                      const compressed = await compressImage(file, "thumbnail");
                      setImage(compressed);
                    } catch (err) {
                      toast.error("Không thể xử lý ảnh: " + err.message);
                    }
                    return false;
                  }}
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh mới</Button>
                </Upload>
                {image ? (
                  <img
                    src={image}
                    alt="preview"
                    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6, marginTop: 8 }}
                  />
                ) : (
                  <img
                    src={valueUpdated?.image?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${valueUpdated.image.url}` : valueUpdated?.image?.url}
                    alt="current"
                    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6, marginTop: 8 }}
                  />
                )}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Button onClick={handleCloseUpdate}>Hủy</Button>
                <Button type="primary" htmlType="submit">Cập nhật</Button>
              </div>
            </form>
          </div>
        </Modal>
      </div>
    </LoadingItem>
  );
}

export default withBase(memo(AdminCategory));
