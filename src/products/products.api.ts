import type { Product, ProductStatus } from "./products.data";
import { mockProducts } from "./products.data";

// تقليد Pagination + Search + Filter
interface GetProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ProductStatus;
}

export const getProducts = async (params: GetProductsParams = {}) => {
  let data = [...mockProducts];

  if (params.search) {
    data = data.filter(p =>
      p.name.toLowerCase().includes(params.search!.toLowerCase())
    );
  }

  if (params.status) {
    data = data.filter(p => p.status === params.status);
  }

  // Pagination
  const page = params.page || 1;
  const pageSize = params.pageSize || 10;
  const start = (page - 1) * pageSize;
  const paged = data.slice(start, start + pageSize);

  return new Promise<{ count: number; results: Product[] }>((resolve) =>
    setTimeout(() => resolve({ count: data.length, results: paged }), 500)
  ); // Simulate network
};

export const toggleStatus = async (id: string) => {
  const product = mockProducts.find(p => p.id === id);
  if (product) {
    product.status = product.status === "active" ? "disabled" : "active";
  }
  return new Promise<Product>((resolve) => setTimeout(() => resolve(product!), 300));
};

export const createProduct = async (product: Partial<Product>) => {
  const newProduct: Product = {
    ...product,
    id: `prod-${mockProducts.length + 1}`,
    final_price: (product.base_price || 0) * 1.2,
    slug: product.slug || product.name?.toLowerCase().replace(/\s+/g, "-") || "new-product",
    status: product.status || "active",
    updated_at: new Date().toISOString(),
  } as Product;
  mockProducts.push(newProduct);
  return new Promise<Product>((resolve) => setTimeout(() => resolve(newProduct), 300));
};

export const updateProduct = async (id: string, product: Partial<Product>) => {
  const index = mockProducts.findIndex(p => p.id === id);
  if (index === -1) throw new Error("Product not found");
  mockProducts[index] = { ...mockProducts[index], ...product, updated_at: new Date().toISOString() };
  return new Promise<Product>((resolve) => setTimeout(() => resolve(mockProducts[index]), 300));
};
