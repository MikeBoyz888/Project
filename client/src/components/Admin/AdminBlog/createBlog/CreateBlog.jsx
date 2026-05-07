import React, { memo, useState } from "react";
import { Button, Input, Card, Upload } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useForm, Controller } from "react-hook-form";
import Edittor from "../../../common/inputComponet/Edittor";
import { createBlog } from "../../../../api/blog";
import withBase from "../../../../hocs/withBase.js";
import LoadingItem from "../../../Loading/LoadingItem.jsx";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { compressImage } from "../../../../helper/imageUtils";
function CreateBlog({ setActive }) {
  const [image, setImage] = useState(null);
  const [des, setDes] = useState(null);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm();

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
      const data = {
        title: res.title,
        content: des,
        avatar: image,
      };
      setLoading(true);
      const respose = await createBlog(data);
      setLoading(false);
      if (respose.success) {
        queryClient.invalidateQueries("blog");
        setActive(7);
      }
    } catch (e) {
      setLoading(false);
      toast.warning(e?.response?.data?.mes);
    }
  };
  return (
    <LoadingItem isLoading={loading}>
      <Card title="Tạo bài viết mới">
        <form onSubmit={handleSubmit(onCreate)}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>
              Tiêu đề
            </label>
            <Controller
              name="title"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  {...field}
                  placeholder="Nhập tiêu đề bài viết"
                  type="text"
                  id="title"
                />
              )}
            />
            {errors?.title && <p style={{ color: "#ff4d4f", fontSize: 14, marginTop: 4 }}>Tiêu đề không được bỏ trống</p>}
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Nội dung</label>
            <Edittor value={des} setValue={setDes} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 8, fontWeight: 500 }}>Ảnh bìa</label>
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
                style={{
                  width: 200,
                  height: 200,
                  objectFit: "cover",
                  borderRadius: 8,
                  marginTop: 12,
                  display: "block"
                }}
                src={image}
                alt=""
              />
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button disabled={!des || !image} type="primary" htmlType="submit">
              Tạo mới
            </Button>
          </div>
        </form>
      </Card>
    </LoadingItem>
  );
}

export default withBase(memo(CreateBlog));
