const API_URL = process.env.NEXT_PUBLIC_URL_SERVER;

async function getProduct(slug) {
  try {
    const res = await fetch(`${API_URL}/product/get-product/${slug}`, {
      cache: "no-store",
    });
    const data = await res.json();
    return data?.product || null;
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  
  if (!product) {
    return {
      title: "Sản phẩm không tồn tại",
    };
  }

  const price = product.price > 0
    ? `${product.price.toLocaleString("vi-VN")}đ`
    : "Liên hệ";

  const discount = product.discount > 0
    ? ` - Giảm ${product.discount}%`
    : "";

  const description = product.des
    ? product.des.replace(/<[^>]*>/g, "").substring(0, 160)
    : `Mua ${product.name} giá ${price}. Giao hàng nhanh, bảo hành chính hãng.`;

  const imageUrl = product.image?.[0]?.url || "";

  return {
    title: `${product.name} | Giá ${price}${discount}`,
    description: description,
    openGraph: {
      title: `${product.name} - ${price}${discount}`,
      description: description,
      images: imageUrl ? [{ url: imageUrl, width: 800, height: 600, alt: product.name }] : [],
      type: "website",
      locale: "vi_VN",
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} - ${price}`,
      description: description,
      images: imageUrl ? [imageUrl] : [],
    },
    other: {
      "product:price:amount": product.price,
      "product:price:currency": "VND",
    },
  };
}

// JSON-LD Structured Data for Google Rich Results
function ProductJsonLd({ product }) {
  if (!product) return null;

  const price = product.price > 0 ? product.price - (product.price * (product.discount || 0)) / 100 : 0;
  
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.des ? product.des.replace(/<[^>]*>/g, "").substring(0, 500) : "",
    image: product.image?.map((img) => img.url) || [],
    sku: product._id,
    ...(price > 0 && {
      offers: {
        "@type": "Offer",
        price: price,
        priceCurrency: "VND",
        availability: product.color?.[0]?.quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      },
    }),
    ...(product.ratings && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.ratings,
        reviewCount: product.reviews?.length || 0,
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

import ProductInforContent from "./ProductInforContent";

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  return (
    <>
      <ProductJsonLd product={product} />
      <ProductInforContent slug={slug} initialProduct={product} />
    </>
  );
}
