import React, { memo, useEffect, useState } from "react";
import "./Homepage.scss";
import { getBanner } from "../../api/banner";
import { useSelector } from "react-redux";
import Loading from "../../componets/Loading/Loading";
import withBase from "../../hocs/withBase";
import { useSettings } from "../../contexts/SettingsContext";

// Layout components
import DefaultLayout from "./layouts/DefaultLayout";
import EcommerceLayout from "./layouts/EcommerceLayout";
import MinimalLayout from "./layouts/MinimalLayout";
import MagazineLayout from "./layouts/MagazineLayout";
import ShowcaseLayout from "./layouts/ShowcaseLayout";

const LAYOUT_MAP = {
  default: DefaultLayout,
  ecommerce: EcommerceLayout,
  minimal: MinimalLayout,
  magazine: MagazineLayout,
  showcase: ShowcaseLayout,
};

function Hompage({ navigate }) {
  const [dataBanner, setDataBanner] = useState([]);
  const { settings } = useSettings();
  const { data } = useSelector((state) => state.products);
  const { data: category } = useSelector((state) => state.category);
  const fetchbanner = async () => {
    const res = await getBanner();
    setDataBanner(res?.response);
  };

  useEffect(() => {
    fetchbanner();
    document.title = "Trang chủ";
  }, []);

  // Get the layout component based on settings
  const layoutId = settings?.homepageLayout || "default";
  const LayoutComponent = LAYOUT_MAP[layoutId] || DefaultLayout;

  return (
    <div className="container">
      <LayoutComponent
        dataBanner={dataBanner}
        data={data}
        category={category}
        settings={settings}
        navigate={navigate}
      />
    </div>
  );
}

export default withBase(memo(Hompage));
