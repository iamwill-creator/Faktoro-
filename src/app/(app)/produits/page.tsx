import type { Metadata } from "next";
import { ProductsView } from "@/components/products/products-view";
import {
  getOrganization,
  listProducts,
} from "@/lib/data/supabase/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produits & services",
};

export default async function ProductsPage() {
  const [products, org] = await Promise.all([
    listProducts(),
    getOrganization(),
  ]);

  return (
    <ProductsView products={products} defaultTaxRate={org.defaultTaxRate} />
  );
}
