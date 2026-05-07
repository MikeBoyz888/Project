const API_URL = process.env.NEXT_PUBLIC_URL_SERVER;

async function getBlogData(id) {
  try {
    const res = await fetch(`${API_URL}/blog/get-blog/${id}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return data?.blog || null;
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const blog = await getBlogData(id);

  if (!blog) {
    return {
      title: "Bài viết không tồn tại",
    };
  }

  const description = blog.content
    ? blog.content.replace(/<[^>]*>/g, "").substring(0, 160)
    : `Đọc bài viết ${blog.title}`;

  return {
    title: blog.title,
    description: description,
    openGraph: {
      title: blog.title,
      description: description,
      type: "article",
      locale: "vi_VN",
      images: blog.image ? [{ url: blog.image, alt: blog.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: description,
    },
  };
}

function BlogJsonLd({ blog }) {
  if (!blog) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.content ? blog.content.replace(/<[^>]*>/g, "").substring(0, 500) : "",
    ...(blog.image && { image: blog.image }),
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

import BlogInforContent from "./BlogInforContent";

export default async function BlogDetailPage({ params }) {
  const { id } = await params;
  const blog = await getBlogData(id);

  return (
    <>
      <BlogJsonLd blog={blog} />
      <BlogInforContent id={id} initialBlog={blog} />
    </>
  );
}
