import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateProduct, useUpdateProduct } from "./products.queries";
import type { Product } from "./products.data";

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  slug: z
    .string()
    .min(1, "Slug is required"),
  category: z
    .string()
    .min(1, "Category is required"),
  base_price: z
    .number()
    .positive("Base price must be greater than 0"),
  status: z.enum(["active", "disabled"]),
});

interface Props {
  product?: Product;
  onClose: () => void;
}

export const ProductForm: React.FC<Props> = ({ product, onClose }) => {
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: (product as z.infer<typeof schema>) || { status: "active" },
  });

  useEffect(() => {
    if (product) {
      Object.entries(product).forEach(([key, value]) => setValue(key as any, value));
    }
  }, [product]);

  const onSubmit = (data: z.infer<typeof schema>) => {
    if (product) {
      updateMutation.mutate({ id: product.id, data }, { onSuccess: onClose });
    } else {
      createMutation.mutate(data, { onSuccess: onClose });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
    >
      <h3 className="text-base font-semibold text-slate-900">
        {product ? "Update product" : "Create product"}
      </h3>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-800" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          placeholder="Product name"
          className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.name ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-blue-500"
          }`}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-800" htmlFor="slug">
          Slug
        </label>
        <input
          id="slug"
          placeholder="product-slug"
          className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.slug ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-blue-500"
          }`}
          aria-invalid={!!errors.slug}
          {...register("slug")}
        />
        {errors.slug && <p className="mt-1 text-xs text-red-500">{errors.slug.message}</p>}
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-800" htmlFor="category">
          Category
        </label>
        <select
          id="category"
          className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.category ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-blue-500"
          }`}
          aria-invalid={!!errors.category}
          {...register("category")}
        >
          <option value="">Select category</option>
          <option value="Topup">Topup</option>
          <option value="Subscription">Subscription</option>
        </select>
        {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category.message}</p>}
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-800" htmlFor="base_price">
          Base price
        </label>
        <input
          id="base_price"
          type="number"
          step="0.0001"
          placeholder="0.001"
          className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:ring-1 focus:ring-blue-500 ${
            errors.base_price ? "border-red-500 focus:border-red-500" : "border-slate-300 focus:border-blue-500"
          }`}
          aria-invalid={!!errors.base_price}
          {...register("base_price", { valueAsNumber: true })}
        />
        {errors.base_price && (
          <p className="mt-1 text-xs text-red-500">{errors.base_price.message}</p>
        )}
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-800" htmlFor="status">
          Status
        </label>
        <select
          id="status"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          {...register("status")}
        >
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
          className="inline-flex items-center rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {product
            ? updateMutation.isPending || isSubmitting
              ? "Saving..."
              : "Save changes"
            : createMutation.isPending || isSubmitting
              ? "Creating..."
              : "Create product"}
        </button>
      </div>
    </form>
  );
};
