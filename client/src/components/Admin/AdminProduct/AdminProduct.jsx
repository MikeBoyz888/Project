import React, { memo, useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Table, Button, Space, Image, Tag, Modal, Input, Select, InputNumber, Row, Col, Card, Form, Upload, Statistic } from "antd";
import { FaPencilAlt } from "react-icons/fa";
import { AiOutlineDelete, AiOutlinePlus } from "react-icons/ai";
import { FaBoxOpen, FaTags, FaDollarSign } from "react-icons/fa";
import { SearchOutlined, ReloadOutlined, UploadOutlined } from "@ant-design/icons";
import Swal from "sweetalert2";
import * as productApi from "../../../api/product";
import { getProductStats } from "../../../api/stats";
import { CiCirclePlus } from "react-icons/ci";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import withBase from "../../../hocs/withBase";
import LoadingItem from "../../Loading/LoadingItem";
import { colors } from "../../../static/Admin";
import Edittor from "../../common/inputComponet/Edittor";
import { fetchProduct, setFilters, resetFilters } from "../../../redux/slice/productSlice";
import { formatNumber } from "../../../helper/format";
import { compressMultipleImages } from "../../../helper/imageUtils";

const { Option } = Select;

function AdminProduct({ dispatch: outerDispatch }) {
  const reduxDispatch = useDispatch();
  const { data, totalPages, currentPage, filters } = useSelector((state) => state.products);
  const { data: category } = useSelector((state) => state.category);
  const [isOpen, setisOpen] = useState(false);
  const [isOpenUpdate, setisOpenUpdate] = useState(false);
  const [image, setImage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [valueUpdated, setValueUpdated] = useState(null);
  const [color, setColor] = useState({
    color: "",
    quantity: "",
    price: "",
  });
  const [listColor, setListColor] = useState([]);
  const [listSpec, setListSpec] = useState([]);
  const [spec, setSpec] = useState({ name: "", value: "" });
  const [listGift, setListGift] = useState([]);
  const [gift, setGift] = useState({ name: "", description: "", value: "" });
  const [des, setDes] = useState("");
  const [searchName, setSearchName] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterMinPrice, setFilterMinPrice] = useState("");
  const [filterMaxPrice, setFilterMaxPrice] = useState("");
  const [stats, setStats] = useState({ totalProducts: 0, discountedProducts: 0, avgPrice: 0 });

  const fetchStats = async () => {
    try {
      const res = await getProductStats();
      if (res?.success) {
        setStats(res.stats);
      }
    } catch (e) {
      console.log("Error fetching product stats", e);
    }
  };

  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
    clearErrors,
  } = useForm();

  useEffect(() => {
    reduxDispatch(fetchProduct(filters));
  }, [filters, reduxDispatch]);

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    reduxDispatch(
      setFilters({
        page: 1,
        name: searchName,
        category: filterCategory,
        minPrice: filterMinPrice ? parseFloat(filterMinPrice) : undefined,
        maxPrice: filterMaxPrice ? parseFloat(filterMaxPrice) : undefined,
      })
    );
  };

  const handleResetFilters = () => {
    setSearchName("");
    setFilterCategory("");
    setFilterMinPrice("");
    setFilterMaxPrice("");
    reduxDispatch(resetFilters());
  };

  const handlePageChange = (newPage) => {
    reduxDispatch(
      setFilters({
        ...filters,
        page: newPage,
      })
    );
  };
  const columns = [
    {
      title: "ID",
      dataIndex: "_id",
      key: "_id",
      ellipsis: true,
      width: 100,
    },
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
      width: 200,
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
      ellipsis: true,
      render: (slug) => <code>{slug || "—"}</code>,
    },
    {
      title: "Danh Mục",
      dataIndex: "category",
      key: "category",
      width: 150,
      render: (category) => category?.name,
    },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      width: 120,
      render: (price) => formatNumber(price),
    },
    {
      title: "Giảm Giá",
      dataIndex: "discount",
      key: "discount",
      width: 100,
      render: (discount) => `${discount}%`,
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 80,
      render: (image) => (
        <Image
          src={image?.[0]?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${image?.[0]?.url}` : image?.[0]?.url}
          alt="Product"
          width={50}
          height={50}
          style={{ objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Số Lượng",
      dataIndex: "color",
      key: "color",
      width: 180,
      render: (colors) => (
        <div>
          {colors?.map((item, index) => (
            <Tag key={index} color="blue">
              {item.color}: {item.quantity}
            </Tag>
          ))}
        </div>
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
            title="Chỉnh sửa sản phẩm"
          />
          <Button
            danger
            icon={<AiOutlineDelete />}
            onClick={() => handleDelete(record)}
            title="Xóa sản phẩm"
          />
        </Space>
      ),
    },
  ];

  const handleDelete = async (record) => {
    try {
      const { _id } = record;
      Swal.fire({
        title: "Bạn có muốn xóa sản phẩm này?",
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
          const res = await productApi.deleteProduct(_id);
          setLoading(false);
          if (res?.success) {
            toast.success(res?.mes);
            reduxDispatch(fetchProduct(filters));
            Swal.fire({
              title: "Đã xóa!",
              text: "Sản phẩm đã được xóa thành công",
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
        text: "Có lỗi xảy ra khi xóa sản phẩm",
        icon: "error",
        confirmButtonColor: "#ff9921",
        background: "#2A2A2B",
        color: "#ffffff",
      });
    }
  };

  const handleImg = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const compressed = await compressMultipleImages(files, "thumbnail");
      setImage(compressed);
    } catch (err) {
      toast.error("Không thể xử lý ảnh: " + err.message);
    }
  };
  const onCreate = async (res) => {
    try {
      let submitColors = listColor.map(c => ({
        color: c.color,
        quantity: parseInt(c.quantity) || 0,
        price: c.price !== null && c.price !== undefined ? parseFloat(c.price) : null
      }));

      if (submitColors.length === 0) {
        if (!res?.quantity) return toast.warning("Bạn phải nhập Số lượng mặc định hoặc Phân loại màu");
        submitColors = [{ color: "Mặc định", quantity: parseInt(res.quantity) || 0 }];
      }

      const data = {
        name: res?.name,
        category: res.category,
        discount: parseFloat(res.discount) || 0,
        image: image,
        color: submitColors,
        specifications: listSpec,
        gifts: listGift,
        price: parseFloat(res.price) || 0,
        des: des,
      };
      setLoading(true);
      const response = await productApi.createProduct(data);

      setLoading(false);
      if (response?.success) {
        setImage(null);
        reset();
        setDes("");
        setListColor([]);
        setListSpec([]);
        setSpec({ name: "", value: "" });
        setListGift([]);
        setGift({ name: "", description: "", value: "" });
        reduxDispatch(fetchProduct(filters));
        setisOpen(false);
        toast.success("Tạo sản phẩm thành công");
      }
    } catch (e) {
      setLoading(false);
      toast.error(e?.response?.data?.mes || "Có lỗi xảy ra");
    }
  };
  const handleOpenEdit = (record) => {
    setImage(null);
    setValueUpdated(record);
    setListColor(record?.color || []);
    setListSpec(record?.specifications || []);
    setListGift(record?.gifts || []);
    setisOpenUpdate(true);
  };

  const handleCloseCreate = () => {
    setisOpen(false);
    setImage([]);
    setListColor([]);
    setListSpec([]);
    setListGift([]);
    setDes("");
    setColor({ color: "", quantity: "", price: "" });
    setSpec({ name: "", value: "" });
    setGift({ name: "", description: "", value: "" });
    reset();
  };

  const handleCloseUpdate = () => {
    setisOpenUpdate(false);
    setImage([]);
    setListColor([]);
    setListSpec([]);
    setListGift([]);
    setColor({ color: "", quantity: "", price: "" });
    setSpec({ name: "", value: "" });
    setGift({ name: "", description: "", value: "" });
  };

  const handOnchageColor = (e) => {
    setColor({ ...color, color: e.target.value });
  };
  const handleAddColor = () => {
    if (!color.color) {
      toast.warning("Vui lòng nhập tên phân loại");
    } else if (!listColor?.some((item) => item.color === color.color)) {
      setListColor((prevListColor) => [...prevListColor, {
        color: color.color,
        quantity: parseInt(color.quantity) || 0,
        price: color.price !== null && color.price !== "" ? parseFloat(color.price) : null
      }]);
      setColor({ color: "", quantity: "", price: "" });
    } else {
      toast.warning("Phân loại này đã tồn tại");
    }
  };
  const handleDeleteColor = (item) => {
    const filter = listColor?.filter((el) => el.color !== item.color);
    setListColor(filter);
  };
  const handleAddSpec = () => {
    if (!spec.name || !spec.value) {
      toast.warning("Bạn không được bỏ trống thông số");
    } else if (!listSpec?.some((item) => item.name === spec.name)) {
      setListSpec((prev) => [...prev, { name: spec.name, value: spec.value }]);
      setSpec({ name: "", value: "" });
    } else {
      toast.warning("Thông số này đã tồn tại");
    }
  };
  const handleDeleteSpec = (item) => {
    setListSpec(listSpec.filter((el) => el.name !== item.name));
  };
  const handleAddGift = () => {
    if (!gift.name) {
      toast.warning("Tên quà tặng không được bỏ trống");
    } else if (!listGift?.some((item) => item.name === gift.name)) {
      setListGift((prev) => [...prev, { name: gift.name, description: gift.description || '', value: parseFloat(gift.value) || 0 }]);
      setGift({ name: "", description: "", value: "" });
    } else {
      toast.warning("Quà tặng này đã tồn tại");
    }
  };
  const handleDeleteGift = (item) => {
    setListGift(listGift.filter((el) => el.name !== item.name));
  };
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const colorData = listColor.length > 0 ? listColor : valueUpdated.color;
      const data = {
        name: valueUpdated.name,
        category: typeof valueUpdated.category === "string" ? valueUpdated.category : valueUpdated.category?._id,
        des: valueUpdated.des,
        discount: parseFloat(valueUpdated.discount) || 0,
        price: parseFloat(valueUpdated.price) || 0,
        image: image ? image : valueUpdated.image,
        color: colorData.map(c => ({
          color: c.color,
          quantity: parseInt(c.quantity) || 0,
          price: c.price !== null && c.price !== undefined ? parseFloat(c.price) : null
        })),
        specifications: listSpec,
        gifts: listGift,
      };
      setLoading(true);
      const res = await productApi.updateProduct(valueUpdated._id, data);
      setLoading(false);
      if (res.success) {
        toast.success("Cập nhật sản phẩm thành công");
        setImage(null);
        setListColor([]);
        setisOpenUpdate(false);
        reduxDispatch(fetchProduct(filters));
      }
    } catch (e) {
      setLoading(false);
      toast.error(e?.response?.data?.mes || e?.response?.statusText || "Có lỗi xảy ra");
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

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Tổng Số Chủng Loại Sản Phẩm" 
                value={stats.totalProducts} 
                prefix={<FaBoxOpen style={{ color: '#1890ff' }} />} 
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Sản Phẩm Đang Khuyến Mãi" 
                value={stats.discountedProducts} 
                prefix={<FaTags style={{ color: '#cf1322' }} />} 
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Giá Trị Trung Bình 1 SP" 
                value={stats.avgPrice} 
                prefix={<FaDollarSign style={{ color: '#52c41a' }} />} 
                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' đ'}
              />
            </Card>
          </Col>
        </Row>
        
        <Card style={{ marginBottom: 24 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Input.Search
                placeholder="Tìm kiếm sản phẩm..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onSearch={handleSearch}
                enterButton={<SearchOutlined />}
                allowClear
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Select
                placeholder="Chọn danh mục"
                value={filterCategory || undefined}
                onChange={(value) => setFilterCategory(value || "")}
                style={{ width: "100%" }}
                allowClear
              >
                {category?.map((cat) => (
                  <Option value={cat._id} key={cat._id}>
                    {cat.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} sm={12} lg={4}>
              <InputNumber
                placeholder="Giá tối thiểu"
                value={filterMinPrice || undefined}
                onChange={(value) => setFilterMinPrice(value || "")}
                style={{ width: "100%" }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Col>
            <Col xs={12} sm={12} lg={4}>
              <InputNumber
                placeholder="Giá tối đa"
                value={filterMaxPrice || undefined}
                onChange={(value) => setFilterMaxPrice(value || "")}
                style={{ width: "100%" }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
              />
            </Col>
            <Col xs={12} sm={12} lg={2}>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                style={{ width: "100%" }}
              >
                Tìm
              </Button>
            </Col>
            <Col xs={12} sm={12} lg={2}>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
                style={{ width: "100%" }}
              >
                Xóa
              </Button>
            </Col>
          </Row>
        </Card>

        <h2 style={{ marginBottom: 16 }}>Sản phẩm</h2>
        <Table
          columns={columns}
          dataSource={data?.map(item => ({ ...item, key: item._id })) || []}
          pagination={{
            current: currentPage,
            total: totalPages * 10,
            pageSize: 10,
            onChange: handlePageChange,
            showSizeChanger: false,
            showTotal: (total) => `Tổng: ${total} sản phẩm`,
          }}
          scroll={{ x: 1400 }}
        />
        <Modal
          title="Tạo Sản Phẩm Mới"
          open={isOpen}
          onCancel={handleCloseCreate}
          footer={null}
          width={900}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            <form action="" onSubmit={handleSubmit(onCreate)}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Tên sản phẩm</label>
                <input type="hidden" {...register("name", { required: true })} />
                <Input
                  placeholder="Nhập tên sản phẩm"
                  id="name"
                  onChange={(e) => {
                    setValue("name", e.target.value, { shouldValidate: true });
                    clearErrors("name");
                  }}
                />
                {errors?.name && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Tên sản phẩm không được bỏ trống</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="category" style={{ display: "block", marginBottom: 8 }}>Loại sản phẩm</label>
                <input type="hidden" {...register("category", { required: true })} />
                <Select
                  id="category"
                  placeholder="Chọn loại sản phẩm"
                  style={{ width: "100%" }}
                  onChange={(value) => {
                    setValue("category", value, { shouldValidate: true });
                    clearErrors("category");
                  }}
                >
                  {category?.map((item) => (
                    <Option value={item._id} key={item._id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
                {errors.category && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Vui lòng chọn loại sản phẩm</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Giá sản phẩm</label>
                <input type="hidden" defaultValue={0} {...register("price")} />
                <Input
                  placeholder="Nhập giá sản phẩm (Bỏ trống hoặc gõ 0 = Bán Liên hệ)"
                  type="text"
                  id="price"
                  onChange={(e) => {
                    setValue("price", e.target.value);
                  }}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Số lượng mặc định (NẾU KHÔNG DÙNG PHÂN LOẠI MÀU)</label>
                <input type="hidden" defaultValue={0} {...register("quantity")} />
                <Input
                  placeholder="Để trống nếu có thêm màu ở dưới (Mặc định: 0)"
                  type="number"
                  onChange={(e) => setValue("quantity", e.target.value)}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Giảm giá</label>
                <input type="hidden" defaultValue={0} {...register("discount")} />
                <Input
                  placeholder="Phần trăm giảm giá (Mặc định: 0)"
                  type="text"
                  id="discount"
                  onChange={(e) => setValue("discount", e.target.value)}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%" }}>
                  <label style={{ display: "block", marginBottom: 8 }}>Phân loại (Vd: Dung lượng, Mới 99%...)</label>
                  <Input
                    placeholder="Tên phân loại"
                    style={{ width: 180 }}
                    value={color.color || ""}
                    onChange={(e) => setColor({ ...color, color: e.target.value })}
                  />
                  <InputNumber
                    placeholder="Số lượng"
                    style={{ width: 100 }}
                    value={color.quantity || undefined}
                    onChange={(value) => setColor({ ...color, quantity: value })}
                    min={0}
                  />
                  <InputNumber
                    placeholder="Giá riêng (nếu có)"
                    style={{ width: 140 }}
                    value={color.price || undefined}
                    onChange={(value) => setColor({ ...color, price: value })}
                    min={0}
                  />
                  <Button type="primary" icon={<AiOutlinePlus />} onClick={handleAddColor}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listColor?.map((item) => (
                  <div style={{ padding: 8, border: "1px solid #d9d9d9", borderRadius: 6, display: "flex", alignItems: "center", gap: 8 }} key={item?.color}>
                    <p style={{ margin: 0 }}><strong>Màu:</strong> {item?.color}</p>
                    <p style={{ margin: 0 }}><strong>SL:</strong> {item?.quantity}</p>
                    {item?.price !== null && item?.price !== undefined && <p style={{ margin: 0 }}><strong>Giá:</strong> {item?.price}</p>}
                    <Button size="small" danger onClick={() => handleDeleteColor(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%", flexWrap: "wrap", rowGap: 8 }}>
                  <label style={{ display: "block", marginBottom: 8, marginRight: 8 }}>Thông số kỹ thuật</label>
                  <Input
                    placeholder="Tên (VD: Hãng)"
                    style={{ width: 140 }}
                    value={spec.name}
                    onChange={(e) => setSpec({ ...spec, name: e.target.value })}
                  />
                  <Input
                    placeholder="Giá trị (VD: Asus)"
                    style={{ width: 140 }}
                    value={spec.value}
                    onChange={(e) => setSpec({ ...spec, value: e.target.value })}
                  />
                  <Button type="primary" icon={<AiOutlinePlus />} onClick={handleAddSpec}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listSpec?.map((item, index) => (
                  <div style={{ padding: 8, border: "1px solid #d9d9d9", borderRadius: 6, display: "flex", alignItems: "center", gap: 8 }} key={index}>
                    <p style={{ margin: 0 }}><strong>{item.name}:</strong> {item.value}</p>
                    <Button size="small" danger onClick={() => handleDeleteSpec(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              {/* Quà tặng kèm - CREATE */}
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%", flexWrap: "wrap", rowGap: 8 }}>
                  <label style={{ display: "block", marginBottom: 8, marginRight: 8, color: "#52c41a", fontWeight: 600 }}>🎁 Quà tặng kèm</label>
                  <Input
                    placeholder="Tên quà (VD: Ốp lưng)"
                    style={{ width: 160 }}
                    value={gift.name}
                    onChange={(e) => setGift({ ...gift, name: e.target.value })}
                  />
                  <Input
                    placeholder="Mô tả (VD: Chính hãng)"
                    style={{ width: 160 }}
                    value={gift.description}
                    onChange={(e) => setGift({ ...gift, description: e.target.value })}
                  />
                  <InputNumber
                    placeholder="Trị giá (VNĐ)"
                    style={{ width: 130 }}
                    value={gift.value || undefined}
                    onChange={(value) => setGift({ ...gift, value: value })}
                    min={0}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  />
                  <Button type="primary" style={{ background: "#52c41a", borderColor: "#52c41a" }} icon={<AiOutlinePlus />} onClick={handleAddGift}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listGift?.map((item, index) => (
                  <div style={{ padding: 8, border: "1px solid #b7eb8f", borderRadius: 6, display: "flex", alignItems: "center", gap: 8, background: "#f6ffed" }} key={index}>
                    <span>🎁</span>
                    <p style={{ margin: 0 }}><strong>{item.name}</strong></p>
                    {item.description && <p style={{ margin: 0, color: "#666" }}>({item.description})</p>}
                    {item.value > 0 && <p style={{ margin: 0, color: "#52c41a" }}>~{formatNumber(item.value)}</p>}
                    <Button size="small" danger onClick={() => handleDeleteGift(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Mô tả</label>
                <Edittor value={des} setValue={setDes} />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label htmlFor="image" style={{ display: "block", marginBottom: 8 }}>
                  Ảnh
                </label>
                <Upload
                  accept="image/*"
                  multiple
                  beforeUpload={async (file, fileList) => {
                    try {
                      const results = await compressMultipleImages(fileList, "thumbnail");
                      setImage(results);
                    } catch (err) {
                      toast.error("Không thể xử lý ảnh: " + err.message);
                    }
                    return false;
                  }}
                  showUploadList={false}
                  fileList={[]}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh (có thể chọn nhiều)</Button>
                </Upload>
                {image && image.length > 0 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {image.map((el, idx) => (
                      <img src={el} alt="" key={idx} style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6 }} />
                    ))}
                  </div>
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
          title="Cập Nhật Sản Phẩm"
          open={isOpenUpdate}
          onCancel={handleCloseUpdate}
          footer={null}
          width={900}
          centered
        >
          <div className="admin-container" style={{ padding: "8px 0" }}>
            <form action="" onSubmit={handleUpdate}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Tên sản phẩm</label>
                <Input
                  placeholder="Nhập tên sản phẩm"
                  type="text"
                  id="name"
                  value={valueUpdated?.name}
                  onChange={(e) => setValueUpdated({ ...valueUpdated, name: e.target.value })}
                />
                {!valueUpdated?.name && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Tên sản phẩm không được bỏ trống</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="category" style={{ display: "block", marginBottom: 8 }}>Loại sản phẩm</label>
                <Select
                  id="category"
                  placeholder="Chọn loại sản phẩm"
                  style={{ width: "100%" }}
                  value={typeof valueUpdated?.category === "string" ? valueUpdated?.category : valueUpdated?.category?._id}
                  onChange={(value) =>
                    setValueUpdated({
                      ...valueUpdated,
                      category: value,
                    })
                  }
                >
                  {category?.map((item) => (
                    <Option value={item._id} key={item._id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
                {!valueUpdated?.category && <p style={{ color: "#ff4d4f", margin: "4px 0 0" }}>Vui lòng chọn loại sản phẩm</p>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Giá sản phẩm</label>
                <Input
                  placeholder="Nhập giá sản phẩm (Bỏ trống hoặc 0 = Bán Liên hệ)"
                  type="text"
                  id="price"
                  value={valueUpdated?.price}
                  onChange={(e) =>
                    setValueUpdated({
                      ...valueUpdated,
                      price: e.target.value,
                    })
                  }
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Giảm giá</label>
                <Input
                  placeholder="Phần trăm giảm giá (Mặc định: 0)"
                  type="text"
                  id="discount"
                  value={valueUpdated?.discount}
                  onChange={(e) =>
                    setValueUpdated({
                      ...valueUpdated,
                      discount: e.target.value,
                    })
                  }
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%" }}>
                  <label style={{ display: "block", marginBottom: 8 }}>Phân loại (Vd: Màu sắc, Dung lượng, Mới 99%...)</label>
                  <Input
                    placeholder="Tên phân loại"
                    style={{ width: 180 }}
                    value={color.color || ""}
                    onChange={(e) => setColor({ ...color, color: e.target.value })}
                  />
                  <InputNumber
                    placeholder="Số lượng"
                    style={{ width: 100 }}
                    value={color.quantity || undefined}
                    onChange={(value) => setColor({ ...color, quantity: value })}
                    min={0}
                  />
                  <InputNumber
                    placeholder="Giá riêng (nếu có)"
                    style={{ width: 140 }}
                    value={color.price || undefined}
                    onChange={(value) => setColor({ ...color, price: value })}
                    min={0}
                  />
                  <Button type="primary" icon={<AiOutlinePlus />} onClick={handleAddColor}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listColor?.map((item) => (
                  <div style={{ padding: 8, border: "1px solid #d9d9d9", borderRadius: 6, display: "flex", alignItems: "center", gap: 8 }} key={item?.color}>
                    <p style={{ margin: 0 }}><strong>Màu:</strong> {item?.color}</p>
                    <p style={{ margin: 0 }}><strong>SL:</strong> {item?.quantity}</p>
                    {item?.price !== null && item?.price !== undefined && <p style={{ margin: 0 }}><strong>Giá:</strong> {item?.price}</p>}
                    <Button size="small" danger onClick={() => handleDeleteColor(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%", flexWrap: "wrap", rowGap: 8 }}>
                  <label style={{ display: "block", marginBottom: 8, marginRight: 8 }}>Thông số kỹ thuật</label>
                  <Input
                    placeholder="Tên (VD: Hãng)"
                    style={{ width: 140 }}
                    value={spec.name}
                    onChange={(e) => setSpec({ ...spec, name: e.target.value })}
                  />
                  <Input
                    placeholder="Giá trị (VD: Asus)"
                    style={{ width: 140 }}
                    value={spec.value}
                    onChange={(e) => setSpec({ ...spec, value: e.target.value })}
                  />
                  <Button type="primary" icon={<AiOutlinePlus />} onClick={handleAddSpec}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listSpec?.map((item, index) => (
                  <div style={{ padding: 8, border: "1px solid #d9d9d9", borderRadius: 6, display: "flex", alignItems: "center", gap: 8 }} key={index}>
                    <p style={{ margin: 0 }}><strong>{item.name}:</strong> {item.value}</p>
                    <Button size="small" danger onClick={() => handleDeleteSpec(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              {/* Quà tặng kèm - UPDATE */}
              <div style={{ marginBottom: 16 }}>
                <Space direction="horizontal" style={{ width: "100%", flexWrap: "wrap", rowGap: 8 }}>
                  <label style={{ display: "block", marginBottom: 8, marginRight: 8, color: "#52c41a", fontWeight: 600 }}>🎁 Quà tặng kèm</label>
                  <Input
                    placeholder="Tên quà (VD: Ốp lưng)"
                    style={{ width: 160 }}
                    value={gift.name}
                    onChange={(e) => setGift({ ...gift, name: e.target.value })}
                  />
                  <Input
                    placeholder="Mô tả (VD: Chính hãng)"
                    style={{ width: 160 }}
                    value={gift.description}
                    onChange={(e) => setGift({ ...gift, description: e.target.value })}
                  />
                  <InputNumber
                    placeholder="Trị giá (VNĐ)"
                    style={{ width: 130 }}
                    value={gift.value || undefined}
                    onChange={(value) => setGift({ ...gift, value: value })}
                    min={0}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                  />
                  <Button type="primary" style={{ background: "#52c41a", borderColor: "#52c41a" }} icon={<AiOutlinePlus />} onClick={handleAddGift}>
                    Thêm
                  </Button>
                </Space>
              </div>
              <div style={{ marginBottom: 16, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {listGift?.map((item, index) => (
                  <div style={{ padding: 8, border: "1px solid #b7eb8f", borderRadius: 6, display: "flex", alignItems: "center", gap: 8, background: "#f6ffed" }} key={index}>
                    <span>🎁</span>
                    <p style={{ margin: 0 }}><strong>{item.name}</strong></p>
                    {item.description && <p style={{ margin: 0, color: "#666" }}>({item.description})</p>}
                    {item.value > 0 && <p style={{ margin: 0, color: "#52c41a" }}>~{formatNumber(item.value)}</p>}
                    <Button size="small" danger onClick={() => handleDeleteGift(item)}>
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", marginBottom: 8 }}>Mô tả</label>
                <Edittor
                  value={valueUpdated?.des}
                  setValue={(value) => setValueUpdated({ ...valueUpdated, des: value })}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label htmlFor="image" style={{ display: "block", marginBottom: 8 }}>
                  Ảnh
                </label>
                <Upload
                  accept="image/*"
                  multiple
                  beforeUpload={async (file, fileList) => {
                    try {
                      const results = await compressMultipleImages(fileList, "thumbnail");
                      setImage(results);
                    } catch (err) {
                      toast.error("Không thể xử lý ảnh: " + err.message);
                    }
                    return false;
                  }}
                  showUploadList={false}
                  fileList={[]}
                >
                  <Button icon={<UploadOutlined />}>Chọn ảnh mới (có thể chọn nhiều)</Button>
                </Upload>
                {image && image.length > 0 ? (
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {image.map((el, idx) => (
                      <img src={el} alt="" key={idx} style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6 }} />
                    ))}
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {valueUpdated?.image?.map((el) => (
                      <img src={el?.url?.startsWith('/') ? `${process.env.REACT_APP_SOCKET_URL}${el.url}` : el?.url} alt="" key={el?.url} style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 6 }} />
                    ))}
                  </div>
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

export default withBase(memo(AdminProduct));
