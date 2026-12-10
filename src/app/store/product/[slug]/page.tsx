import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DiscountProductPage } from "@/components/store/discount-product-page";
import { EditingAssetsProductPage } from "@/components/store/editing-assets-product-page";
import { StoreProductPage } from "@/components/store/product-page";
import {
  DISCOUNT_INDIAN_DATABASE_SLUG,
  getStoreProductBySlug,
  isStoreProductHidden,
  LIVE_ADS_PRODUCT_SLUG,
  storeProducts,
} from "@/lib/store/products";

type Props = {
  params: Promise<{ slug: string }>;
};

/** Live ads product is served only at /store/product, never here. */
function getSlugProduct(slug: string) {
  if (slug === LIVE_ADS_PRODUCT_SLUG) {
    return null;
  }
  return getStoreProductBySlug(slug);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return storeProducts
    .filter(
      (product) =>
        product.slug !== LIVE_ADS_PRODUCT_SLUG &&
        !isStoreProductHidden(product.slug),
    )
    .map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getSlugProduct(slug);
  if (!product || isStoreProductHidden(product.slug)) {
    return {
      robots: {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false },
      },
    };
  }

  const image = product.images[0];
  // Draft products stay out of Google until published.
  const indexable = product.published;
  const cleanTitle = product.title.replace(/\s+/g, " ").trim();

  return {
    title: { absolute: `${cleanTitle} | growscaleX` },
    description: product.subtitle,
    robots: {
      index: indexable,
      follow: indexable,
      googleBot: { index: indexable, follow: indexable },
    },
    openGraph: {
      title: `${cleanTitle} | growscaleX`,
      description: product.subtitle,
      type: "website",
      images: image ? [{ url: image.src, alt: image.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${cleanTitle} | growscaleX`,
      description: product.subtitle,
      images: image ? [image.src] : undefined,
    },
  };
}

export default async function StoreSlugProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getSlugProduct(slug);
  if (!product || isStoreProductHidden(product.slug)) {
    notFound();
  }
  if (slug === DISCOUNT_INDIAN_DATABASE_SLUG) {
    return <DiscountProductPage product={product} />;
  }
  if (slug === "editing-assets") {
    return <EditingAssetsProductPage product={product} />;
  }
  return <StoreProductPage product={product} />;
}
