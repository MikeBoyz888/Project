import HomepageContent from "../../componets/homepage/HomepageContent";
import { getServerSettings, buildMetadata } from "../../lib/serverSettings";

export async function generateMetadata() {
  const settings = await getServerSettings();
  return buildMetadata({ title: "Trang chủ" }, settings);
}

export default function HomePage() {
  return <HomepageContent />;
}
