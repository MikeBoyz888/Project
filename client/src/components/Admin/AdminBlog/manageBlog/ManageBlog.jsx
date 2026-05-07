import React, { memo, useEffect, useState } from "react";
import { Table, Button, Space, Image, Modal, Input } from "antd";

import LoadingItem from "../../../Loading/LoadingItem";
import { CiCirclePlus } from "react-icons/ci";
import { FaPencilAlt } from "react-icons/fa";
import { AiOutlineDelete } from "react-icons/ai";
import withBase from "../../../../hocs/withBase";
import { deleteBlog, getBlogs, updateBlog } from "../../../../api/blog";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import Edittor from "../../../common/inputComponet/Edittor";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { compressImage } from "../../../../helper/imageUtils";
function ManageBlog({ setActive }) {
  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [dataEdit, setDataEdit] = useState(null);
  const [image, setImage] = useState(null);
  const queryClient = useQueryClient();
  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      ellipsis: true,
      width: 100,
    },
    {
      title: "Tiêu đề",
      dataIndex: "title",
      key: "title",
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
      title: "Nội dung",
      dataIndex: "content",
      key: "content",
      ellipsis: true,
      render: (content) => {
        const text = content?.slice(0, 80);
        return <div dangerouslySetInnerHTML={{ __html: text }} />;
      },
    },
    {
      title: "Ảnh",
      dataIndex: "avatar",
      key: "avatar",
      width: 100,
      render: (avatar) => (
        <Image
          src={typeof avatar?.url === 'string' && avatar?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${avatar.url}` : avatar?.url}
          alt="Avatar"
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

  const fetchData = async () => {
    try {
      const res = await getBlogs();
      if (res.success) {
        return res?.blog;
      }
    } catch (e) {
      console.log(e);
    }
  };
  const { data: dataBlog } = useQuery({
    queryKey: ["blog"],
    queryFn: fetchData,
    retry: 1,
    retryDelay: 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    cacheTime: 50000,
    staleTime: 1000 * 600,
  });
  const handleDelete = async (record) => {
    try {
      const { id } = record;
      Swal.fire({
        title: "Bạn có muốn xóa tin tức này?",
        showCancelButton: true,
        confirmButtonText: "Xóa",
      })
        .then(async (result) => {
          if (result.isConfirmed) {
            setLoading(true);
            const res = await deleteBlog(id);
            setLoading(false);
            if (res?.success) {
              fetchData();
              toast.success(res?.mes);
              queryClient.invalidateQueries("blog");
              Swal.fire("Đã xóa!", "", "Thành công");
            }
          }
        })
        .catch((e) => {
          setLoading(false);
          console.log(e);
        });
    } catch (err) {
      setLoading(false);
      console.error("An error occurred:", err);
    }
  };
  const handleOpenEdit = (record) => {
    setDataEdit(record);
    setImage(record?.avatar?.url);
    setIsEdit(true);
  };

  useEffect(() => {
    fetchData();
  }, []);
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
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        title: dataEdit?.title,
        avatar: image,
        content: dataEdit?.content,
      };

      setLoading(true);
      const res = await updateBlog(dataEdit.id, data);
      setLoading(false);

      if (res.success) {
        toast.success("Cập nhật thành công");
        setIsEdit(false);
        queryClient.invalidateQueries("blog");
      }
    } catch (e) {
      setLoading(false);
      toast.warning(e?.response?.data?.mes);
    }
  };
  return (
    <LoadingItem isLoading={loading}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0 }}>Quản lý bài viết</h2>
          <Button type="primary" icon={<CiCirclePlus size={20} />} onClick={() => setActive(14)}>
            Tạo mới
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={dataBlog?.map(item => ({ ...item, key: item.id })) || []}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1200 }}
        />
      </div>

      <Modal
        title="Chỉnh sửa bài viết"
        open={isEdit}
        onCancel={() => setIsEdit(false)}
        footer={null}
        width={900}
      >
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Tiêu đề</label>
            <Input
              placeholder="Nhập tiêu đề bài viết"
              required
              type="text"
              value={dataEdit?.title || ""}
              onChange={(e) => setDataEdit({ ...dataEdit, title: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Nội dung</label>
            <Edittor
              value={dataEdit?.content || ""}
              setValue={(value) =>
                setDataEdit({
                  ...dataEdit,
                  content: value,
                })
              }
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Ảnh bìa</label>
            <div>
              <label htmlFor="image">
                <Button>Chọn ảnh</Button>
              </label>
              <input 
                id="image" 
                type="file" 
                hidden 
                onChange={(e) => handleImg(e)}
                accept="image/*"
              />
              {image && (
                <div style={{ marginTop: 12 }}>
                  <img src={typeof image === 'string' && image.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${image}` : image} alt="Preview" style={{ width: 200, height: 200, objectFit: "cover", borderRadius: 8 }} />
                  <Button 
                    danger
                    style={{ marginTop: 8, display: "block" }}
                    onClick={() => setImage(null)}
                  >
                    Xóa ảnh
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button onClick={() => setIsEdit(false)}>
              Hủy
            </Button>
            <Button 
              type="primary"
              htmlType="submit"
              disabled={!dataEdit?.title || !image}
            >
              Cập nhật
            </Button>
          </div>
        </form>
      </Modal>
    </LoadingItem>
  );
}

export default withBase(memo(ManageBlog));
