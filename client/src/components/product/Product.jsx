import React, { memo } from "react";
import "./Product.scss";
import CardProductCbn from "../card/cardProduct/CardProductCbn";
import { useLogo } from "../../hooks/useLogo";
function Product({ data, category }) {
  const logo = useLogo();
  return (
    <div className="content">
      <div className="box-product">
        {data && data?.length > 0 ? (
          <div className="box-product--main">
            <div className="box-product--main--header">
              <img src={logo} className="right--image" alt="" />
              <h1>{category?.name}</h1>
            </div>

            <div className="box-product--product">
              {data?.map((item) => (
                <CardProductCbn data={item} key={item._id} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default memo(Product);
