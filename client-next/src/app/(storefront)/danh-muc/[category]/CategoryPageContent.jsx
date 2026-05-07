"use client";
import React, { memo, useEffect, useState } from "react";
import "../../../../componets/product/ProductPage.scss";
import { useParams } from "next/navigation";
import { getProductCategory } from "../../../../api/product";
import CardProductCbn from "../../../../componets/card/cardProduct/CardProductCbn";
import { useSelector } from "react-redux";
import ProductCardSkeleton from "../../../../componets/skeleton/ProductCardSkeleton";
import { useSettings } from "../../../../contexts/SettingsContext";

function CategoryPageContent({ category: initialCategory }) {
  const params = useParams();
  const category = params?.category || initialCategory;
  const { settings } = useSettings();
  const [dataProduct, setDataProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataArrange, setDataArrange] = useState([]);
  const { data } = useSelector((state) => state.category);

  const fetchdataProduct = async () => {
    try {
      setLoading(true);
      const res = await getProductCategory(category);
      setLoading(false);
      setDataProduct(res.products);
    } catch (e) {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchdataProduct();
    setDataArrange([]);
  }, [category]);

  const nameCategory = data?.filter((el) => el?.slug === category || el?._id === category);
  const handleSelect = (e) => {
    const value = e.target.value;
    let sortedData;
    switch (value) {
      case "new":
        sortedData = dataProduct;
        break;
      case "asc":
        sortedData = [...dataProduct].sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "dec":
        sortedData = [...dataProduct].sort((a, b) => Number(b.price) - Number(a.price));
        break;
      default:
        sortedData = dataProduct;
        break;
    }
    setDataArrange(sortedData);
  };

  return (
    <div className="product">
      <div className="content">
        <div className="product--name">
          {settings?.websiteLogo && <img src={settings.websiteLogo} className="right--image" alt="" />}
          <h1>{nameCategory ? nameCategory[0]?.name : null}</h1>
        </div>
        <div className="product--arrange">
          <select onChange={(e) => handleSelect(e)}>
            <option value="new">Mới nhất</option>
            <option value="dec">Giá cao đến thấp</option>
            <option value="asc">Giá thấp đến cao</option>
          </select>
        </div>
        {loading ? (
          <div className="product--list">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <ProductCardSkeleton key={item} />
            ))}
          </div>
        ) : dataProduct?.length > 0 ? (
          <div className="product--list">
            {dataArrange.length > 0
              ? dataArrange?.map((el) => <CardProductCbn key={el?._id} data={el} />)
              : dataProduct?.map((el) => <CardProductCbn key={el?._id} data={el} />)}
          </div>
        ) : (
          <div className="product--null">
            <h1>Xin lỗi, tạm thời chưa có sản phẩm!</h1>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(CategoryPageContent);
