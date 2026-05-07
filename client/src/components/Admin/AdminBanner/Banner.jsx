import React, { lazy, useEffect, useState } from "react";
import { Button, Modal, Card } from "antd";
import { createBaner, deleteBanner, getBanner } from "../../../api/banner";
import { AiOutlineDelete } from "react-icons/ai";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import LoadingItem from "../../../componets/Loading/LoadingItem";
import { compressImage } from "../../../helper/imageUtils";

function Banner() {
  const [dataBanner, setDataBanner] = useState([]);
  const [isOpen, setisOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchbanner = async () => {
    const res = await getBanner();
    setDataBanner(res?.response);
  };

  useEffect(() => {
    fetchbanner();
  }, []);

  const handleDelete = async (data) => {
    try {
      const id = data._id;
      Swal.fire({
        title: "Bạn có muốn xóa danh mục này?",
        showCancelButton: true,
        confirmButtonText: "Xóa",
      }).then(async (result) => {
        if (result.isConfirmed) {
          setLoading(true);
          const res = await deleteBanner(id);
          setLoading(false);
          if (res?.response?.success) {
            toast.success(res?.response?.mes);
            Swal.fire("Đã xóa!", "", "Thành công");
            fetchbanner();
          }
        }
      });
    } catch (e) {
      setLoading(false);
    }
  };

  const handleImg = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      // Nén banner: max 1920x800, chất lượng cao
      const compressed = await compressImage(file, "banner");
      setImage(compressed);
    } catch (err) {
      toast.error("Không thể xử lý ảnh: " + err.message);
    }
  };

  const handleCreate = async () => {
    try {
      if (!image) {
        toast.warning("Bạn phải chọn ảnh");
        return;
      }
      setLoading(true);
      setisOpen(false);
      const res = await createBaner({ image: image });
      setLoading(false);
      if (res.success) {
        setImage(null);
        fetchbanner();
        toast.success("Tạo thành công");
      }
    } catch (e) {
      setLoading(false);
    }
  };

  return (
    <LoadingItem isLoading={loading}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0 }}>Quản lý Banner</h2>
          <Button
            type="primary"
            size="large"
            onClick={() => setisOpen(true)}
          >
            + Tạo mới
          </Button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {dataBanner?.length > 0 ? (
            dataBanner.map((banner) => (
              <Card 
                key={banner._id}
                hoverable
                cover={<img src={banner?.image?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${banner.image.url}` : banner?.image?.url} alt="Banner" style={{ height: 200, objectFit: "cover" }} />}
                actions={[
                  <Button
                    danger
                    icon={<AiOutlineDelete />}
                    onClick={() => handleDelete(banner)}
                    title="Xóa banner"
                  >
                    Xóa
                  </Button>
                ]}
              />
            ))
          ) : (
            <div style={{ padding: 40, textAlign: "center", border: "1px dashed #d9d9d9", borderRadius: 6 }}>
              <p style={{ color: "#888" }}>Chưa có banner nào. Hãy tạo mới!</p>
            </div>
          )}
        </div>

        <Modal
          title="Tạo Banner Mới"
          open={isOpen}
          onCancel={() => setisOpen(false)}
          footer={[
            <Button key="cancel" onClick={() => setisOpen(false)}>
              Hủy
            </Button>,
            <Button key="create" type="primary" onClick={handleCreate} disabled={!image}>
              Tạo mới
            </Button>
          ]}
        >
          <div className="admin-container" style={{ padding: "16px 0" }}>
            <div>
              <label htmlFor="image" style={{ display: "block", marginBottom: 8 }}>
                Chọn ảnh
              </label>
              <input
                id="image"
                type="file"
                onChange={(e) => handleImg(e)}
                accept="image/*"
                style={{ marginBottom: 16 }}
              />
              
              {image ? (
                <div>
                  <img src={image} alt="Preview" style={{ width: "100%", borderRadius: 6 }} />
                  <Button
                    onClick={() => setImage(null)}
                    style={{ marginTop: 8 }}
                  >
                    Xóa ảnh
                  </Button>
                </div>
              ) : (
                <div style={{ padding: 40, textAlign: "center", border: "1px dashed #d9d9d9", borderRadius: 6 }}>
                  <p style={{ color: "#888", margin: 0 }}>Chưa có ảnh được chọn</p>
                </div>
              )}
            </div>
          </div>
        </Modal>
      </div>
    </LoadingItem>
  );
}

export default Banner;
