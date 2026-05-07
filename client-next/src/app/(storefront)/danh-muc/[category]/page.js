const API_URL = process.env.NEXT_PUBLIC_URL_SERVER;

async function getCategoryData(slug) {
  try {
    const res = await fetch(`${API_URL}/category/get-category`, { cache: "no-store" });
    const data = await res.json();
    const categories = data?.category || data?.response || [];
    return categories.find((c) => c.slug === slug || c._id === slug) || null;
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = await getCategoryData(category);

  if (!cat) {
    return {
      title: "Danh mục sản phẩm",
    };
  }

  return {
    title: `${cat.name} - Xem tất cả sản phẩm`,
    description: `Danh sách sản phẩm ${cat.name}. Mua online giá tốt, giao hàng nhanh, bảo hành chính hãng.`,
    openGraph: {
      title: `${cat.name} - Sản phẩm chính hãng`,
      description: `Xem tất cả sản phẩm ${cat.name} giá tốt nhất`,
      type: "website",
      locale: "vi_VN",
    },
  };
}

import CategoryPageContent from "./CategoryPageContent";

export default async function CategoryPage({ params }) {
  const { category } = await params;
  return <CategoryPageContent category={category} />;
}
