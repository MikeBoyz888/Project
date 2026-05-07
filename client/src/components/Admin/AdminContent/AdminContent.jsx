import React, { useState } from "react";
import LayoutAdmin from "../LayoutAdmin";
import AdminItem from "../AdminItem/AminItem";

function AdminContent() {
  const [active, setActive] = useState(1);
  return (
    <LayoutAdmin activeMenu={active} setActiveMenu={setActive}>
      <AdminItem active={active} setActive={setActive} />
    </LayoutAdmin>
  );
}

export default AdminContent;
