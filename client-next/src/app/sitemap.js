const API_URL = process.env.NEXT_PUBLIC_URL_SERVER;

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yourwebsite.com";

  // Static pages
  const staticPages = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tin-tuc`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  // Dynamic product pages
  let productPages = [];
  try {
    const res = await fetch(`${API_URL}/product/get-products?limit=1000`, {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    const products = data?.products || [];
    productPages = products.map((product) => ({
      url: `${baseUrl}/san-pham/${product.slug || product._id}`,
      lastModified: new Date(product.updatedAt || product.createdAt),
      changeFrequency: "weekly",
      priority: 0.9,
    }));
  } catch (e) {
    console.error("Error fetching products for sitemap:", e);
  }

  // Dynamic category pages
  let categoryPages = [];
  try {
    const res = await fetch(`${API_URL}/category/get-category`, {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    const categories = data?.category || data?.response || [];
    categoryPages = categories.map((cat) => ({
      url: `${baseUrl}/danh-muc/${cat.slug || cat._id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch (e) {
    console.error("Error fetching categories for sitemap:", e);
  }

  // Dynamic blog pages
  let blogPages = [];
  try {
    const res = await fetch(`${API_URL}/blog/get-blogs`, {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    const blogs = data?.blog || [];
    blogPages = blogs.map((blog) => ({
      url: `${baseUrl}/tin-tuc/${blog.slug || blog._id}`,
      lastModified: new Date(blog.updatedAt || blog.createdAt),
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch (e) {
    console.error("Error fetching blogs for sitemap:", e);
  }

  return [...staticPages, ...productPages, ...categoryPages, ...blogPages];
}
