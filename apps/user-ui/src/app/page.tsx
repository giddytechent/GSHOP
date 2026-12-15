"use client"

import ProductCard from "@/component/cards/ProductCard";
import Hero from "@/component/modules/Hero";
import SectionTitle from "@/component/modules/SectionTitle";
import axiosInstance from "@/utils/axiosInstance";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const {
    data: products,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["products", 1, 10],
    queryFn: async () => {
      const res = await axiosInstance.get(
        "/product/api/get-all-products?page=1&limit=10",
      );
      if (!Array.isArray(res.data?.products)) {
        throw new Error("The products API returned an invalid response.");
      }
      return res.data.products;
    },
    staleTime: 1000 * 60 * 2,
  });

  return (
    <div className="bg-[#f5f5f5]">
      <Hero />
      <div className="md:w-[80%] w-[90%] my-10 m-auto">
        <div className="mb-8">
          <SectionTitle title="Suggested Products" />
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="h-62.5 bg-gray-300 animate-pulse rounded-xl"
              />
            ))}
          </div>
        )}

        {isError && (
          <p role="alert" className="text-red-700">
            Could not load products: {error.message}
          </p>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <p className="text-gray-600">No products are available yet.</p>
        )}

        {!isLoading && !isError && products.length > 0 && (
          <div className="m-auto grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-5 gap-5">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
