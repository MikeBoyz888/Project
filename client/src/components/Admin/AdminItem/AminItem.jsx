import React from "react";
import User from "../User/User";
import Dashboard from "../Dashboard/Dashboard";
import Category from "../AdminCategory/AdminCategory";
import Product from "../AdminProduct/AdminProduct";
import Order from "../AdminOrder/AdminOrder";
import Banner from "../AdminBanner/Banner";
import ManageBlog from "../AdminBlog/manageBlog/ManageBlog";
import CreateBlog from "../AdminBlog/createBlog/CreateBlog";
import Settings from "../AdminSettings/Settings";
import AdminPromoCode from "../AdminPromoCode/AdminPromoCode";
import AdminEvent from "../AdminEvent/AdminEvent";
import RoleManagement from "../RoleManagement/RoleManagement";
import AdminContact from "../AdminContact/AdminContact";

function AminItem({ active, setActive }) {
  let content = null;

  switch (active) {
    case 1:
      content = <Dashboard />;
      break;
    case 2:
      content = <User />;
      break;
    case 3:
      content = <Category />;
      break;
    case 4:
      content = <Product />;
      break;
    case 5:
      content = <Order />;
      break;
    case 6:
      content = <Banner />;
      break;
    case 7:
      content = <ManageBlog setActive={setActive} />;
      break;
    case 8:
      content = <AdminPromoCode />;
      break;
    case 9:
      content = <AdminEvent />;
      break;
    case 10:
      content = <Settings />;
      break;
    case 11:
      content = <RoleManagement />;
      break;
    case 12:
      content = <AdminContact />;
      break;
    case 14:
      content = <CreateBlog setActive={setActive} />;
      break;
    default:
      content = <div>AminItem</div>;
      break;
  }

  return content;
}

export default AminItem;
