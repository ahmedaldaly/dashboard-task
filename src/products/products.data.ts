export type ProductStatus = "active" | "disabled";

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  base_price: number;
  final_price: number;
  status: ProductStatus;
  updated_at: string;
}

// Mock 20 products
export const mockProducts: Product[] = Array.from({ length: 20 }, (_, i) => ({
  id: `prod-${i + 1}`,
  name: `Product ${i + 1}`,
  slug: `product-${i + 1}`,
  category: i % 2 === 0 ? "Topup" : "Subscription",
  base_price: 0.001 * (i + 1),
  final_price: 0.0012 * (i + 1),
  status: i % 3 === 0 ? "disabled" : "active",
  updated_at: new Date(Date.now() - i * 10000000).toISOString(),
}));
