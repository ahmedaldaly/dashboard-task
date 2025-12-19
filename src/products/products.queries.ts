import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProducts, toggleStatus, createProduct, updateProduct } from "./products.api";
import type { Product, ProductStatus } from "./products.data";

interface UseProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ProductStatus;
}

export const useProducts = (params: UseProductsParams) => {
  return useQuery<{ count: number; results: Product[] }>({
    queryKey: ["products", params],
    queryFn: () => getProducts(params),
  });
};

type ToggleContext = {
  prev?: { count: number; results: Product[] };
};

export const useToggleStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<Product, Error, string, ToggleContext>({
    mutationFn: toggleStatus,
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["products"] });
      const prev = queryClient.getQueryData<{ count: number; results: Product[] }>(["products"]);
      queryClient.setQueryData<{ count: number; results: Product[] } | undefined>(
        ["products"],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            results: old.results.map((p: Product) =>
              p.id === id ? { ...p, status: p.status === "active" ? "disabled" : "active" } : p
            ),
          };
        }
      );
      return { prev };
    },
    onError: (_error, _variables, context) => {
      if (context?.prev) {
        queryClient.setQueryData(["products"], context.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation<Product, Error, Partial<Product>>({
    mutationFn: createProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation<Product, Error, { id: string; data: Partial<Product> }>({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
};
