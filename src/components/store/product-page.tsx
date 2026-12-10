import { ProductDetails } from "@/components/store/product-details";
import { ProductHeader } from "@/components/store/product-header";
import { ProductHero } from "@/components/store/product-hero";
import type { StoreProductConfig } from "@/lib/store/product-content";

export function StoreProductPage({ product }: { product: StoreProductConfig }) {
  return (
    <div className="store-root min-h-full">
      {product.topBanner ? (
        <aside
          aria-label="Announcement"
          className="bg-amber-400 text-slate-950 font-bold text-center text-xs sm:text-sm py-2 px-4 shadow-xs tracking-tight border-b border-amber-500/30"
        >
          {product.topBanner}
        </aside>
      ) : null}
      <ProductHeader brandName={product.brandName} />
      <main className="store-shell pt-0 pb-8 sm:pb-12 lg:pb-16">
        <ProductHero product={product} />
        <ProductDetails product={product} />
      </main>
    </div>
  );
}
