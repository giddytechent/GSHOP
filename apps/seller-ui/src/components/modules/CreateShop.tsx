import { shopCategories } from "@/utils/categories";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useForm } from "react-hook-form";

export default function CreateShop({
  sellerId,
  setActiveStep,
}: {
  sellerId: string;
  setActiveStep: (step: number) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const shopCreateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/api/create-shop`,
        data,
        { withCredentials: true },
      );
      return response.data;
    },
    onSuccess: () => {
      setActiveStep(3);
    },
  });

  const onSubmit = async (data: any) => {
    const shopData = { ...data, sellerId };
    shopCreateMutation.mutate(shopData);
  };

  const countWords = (text: string) => text.trim().split(/\s+/).length;

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <h3 className="text-2xl font-semibold text-center mb-4">
          Setup new shop
        </h3>

        <label htmlFor="Shop Name" className="block text-gray-700 mb-1">
          Name *
        </label>
        <input
          type="text"
          placeholder="Shop name"
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("name", {
            required: "Name is required",
          })}
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{String(errors.name.message)}</p>
        )}

        <label htmlFor="Shop Bio" className="block text-gray-700 mb-1">
          Bio (Max 100 words) *
        </label>
        <input
          type="text"
          placeholder="Shop bio"
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("bio", {
            required: "Shop bio is required",
            validate: (value) =>
              countWords(value) <= 100 || "Bio can't exceed 100 words",
          })}
        />
        {errors.bio && (
          <p className="text-red-500 text-sm">{String(errors.bio.message)}</p>
        )}

        <label htmlFor="Shop Address" className="block text-gray-700 mb-1">
          Address *
        </label>
         <input
          type="text"
          placeholder="Shop Location"
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("address", {
            required: "Shop address is required",
          })}
        />
        {errors.address && (
          <p className="text-red-500 text-sm">{String(errors.address.message)}</p>
        )}

        <label htmlFor="Shop opening hours" className="block text-gray-700 mb-1">
          Opening Hours *
        </label>
         <input
          type="text"
          placeholder="e.g., Mon-Fri 9AM - 6PM"
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("opening_hours", {
            required: "Opening hours are required",
          })}
        />
        {errors.opening_hours && (
          <p className="text-red-500 text-sm">{String(errors.opening_hours.message)}</p>
        )}

        <label htmlFor="Shop website" className="block text-gray-700 mb-1">
          Website *
        </label>
         <input
          type="text"
          placeholder="https://example.com"
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("website", {
            pattern: {
                value:/^(https?:\/\/)?([\w\d-]*\.)*\w{2,}(\/.*)?$/,
                message: "Enter a valid URL"
            }
          })}
        />
        {errors.website && (
          <p className="text-red-500 text-sm">{String(errors.website.message)}</p>
        )}

        <label htmlFor="Shop category" className="block text-gray-700 mb-1">
          Category *
        </label>
         <select
          className="w-full p-2 text-gray-500 border border-gray-500 outline-0 rounded! mb-1"
          {...register("category", {
            required: "Category is required"
          })}
        >
            <option value="">Select a category</option>
            {shopCategories.map((category)=>(
                <option key={category.value} value={category.value}>{category.label}</option>
            ))}
        </select>
        {errors.category && (
          <p className="text-red-500 text-sm">{String(errors.category.message)}</p>
        )}

        <button
          type="submit"
          className="w-full text-lg bg-gray-900 text-white py-2 rounded-lg mt-4" 
        >
          Create
        </button>
      </form>
    </div>
  );
}
