import BlogPageContent from "./BlogPageContent";
import { getServerSettings, buildMetadata } from "../../../lib/serverSettings";

export async function generateMetadata() {
  const settings = await getServerSettings();
  return buildMetadata(
    {
      title: "Tin tức",
      description:
        "Cập nhật tin tức mới nhất về công nghệ, điện thoại, laptop và phụ kiện. Đánh giá chi tiết, so sánh sản phẩm.",
    },
    settings
  );
}

export default function BlogListPage() {
  return <BlogPageContent />;
}
