import "./globals.scss";
import AppProviders from "../lib/AppProviders";
import { getServerSettings } from "../lib/serverSettings";

export async function generateMetadata() {
  const settings = await getServerSettings();
  const siteName = settings?.websiteName || "Cửa hàng điện tử";
  const seo = settings?.seo || {};

  return {
    title: {
      default: seo.defaultTitle || `Trang chủ | ${siteName}`,
      template: `%s | ${siteName}`,
    },
    description:
      seo.defaultDescription ||
      settings?.websiteDescription ||
      `${siteName} - Mua sắm điện thoại, laptop, phụ kiện chính hãng giá tốt nhất.`,
    keywords: seo.defaultKeywords
      ? seo.defaultKeywords.split(",").map((k) => k.trim())
      : ["điện thoại", "laptop", "phụ kiện", "mua sắm online"],
    openGraph: {
      title: siteName,
      description:
        seo.defaultDescription || `${siteName} - Mua sắm online giá tốt nhất`,
      type: "website",
      locale: "vi_VN",
      siteName,
      ...(seo.ogImage ? { images: [{ url: seo.ogImage }] } : {}),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body suppressHydrationWarning>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
