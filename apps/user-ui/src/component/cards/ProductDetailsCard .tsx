import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Ratings from "../modules/Ratings";
import { Heart, MapPin, X } from "lucide-react";
import { useRouter } from "next/navigation";
import CartIcon from "../icons/CartIcon";
import { useStore } from "@/store/zustandStore";
import useUser from "@/hooks/useUser";
import useLocationTracking from "@/hooks/useLocationtracking";
import useDeviceTracking from "@/hooks/useDeviceTracking";

export default function ProductDetailsCard({
  data,
  setOpen,
}: {
  data: any;
  setOpen: (open: boolean) => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const [isSelected, setIsSelected] = useState(data?.colors?.[0] || "");
  const [isSizeSelected, setIsSizeSelected] = useState(data?.sizes?.[0] || "");
  const [quantity, setQuantity] = useState(1);

  const addToCart = useStore((state: any) => state.addToCart);
  const removeFromCart = useStore((state: any) => state.removeFromCart);
  const addToWishlist = useStore((state: any) => state.addToWishlist);
  const removeFromWishlist = useStore((state: any) => state.removeFromWishlist);
  const wishlist = useStore((state: any) => state.wishlist);
  const isWishlisted = wishlist.some((item: any) => item.id === data.id);
  const cart = useStore((state: any) => state.cart);
  const isInCart = cart.some((item: any) => item.id === data.id);
  const { user } = useUser();
  const location = useLocationTracking();
  const deviceInfo = useDeviceTracking();

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  const router = useRouter();
  return (
    <div
      className="fixed pt-14 flex items-center justify-center top-0 left-0 h-screen w-full bg-[#0000001d] z-50"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-[90%] md:w-[70%] md:mt-14 2xl:mt-0 h-max max-h-[90vh] overflow-y-auto overscroll-contain min-h-[60vh] p-4 md:p-6 bg-white shadow-md rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex flex-col md:flex-row">
          <div className="w-full md:w-1/2 h-[80%]">
            <Image
              src={data?.images?.[activeImage]?.url}
              alt={data?.images?.[activeImage].url}
              width={400}
              height={400}
              className="w-full rounded-lg object-contain"
            />

            {/* Thumbnails */}
            <div className="flex gap-2 mt-4">
              {data?.images?.map((img: any, index: number) => (
                <div
                  key={index}
                  className={`cursor-pointer border rounded-md ${activeImage === index ? "border-gray-500 pt-1" : "border-transparent"}`}
                  onClick={() => setActiveImage(index)}
                >
                  <Image
                    src={img.url}
                    alt={`Thumbnail ${index}`}
                    width={80}
                    height={80}
                    className="rounded-md"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="w-full md:w-1/2 md:pl-8 mt-6 md:mt-0">
            {/* Seller info */}
            <div className="border-b relative pb-3 border-gray-200 flex items-center justify-between">
              <div className="flex items-start gap-3">
                {/* Shop logo */}
                {data?.Shop?.avatar?.url ? (
                  <Image
                    src={data.Shop.avatar.url}
                    alt={data?.Shop?.name || "Shop Logo"}
                    width={60}
                    height={60}
                    className="rounded-full w-15 h-15 object-cover"
                  />
                ) : (
                  <div
                    className="flex h-15 w-15 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold text-slate-700"
                    aria-label={data?.Shop?.name || "Shop"}
                  >
                    {data?.Shop?.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                )}

                <div>
                  <Link
                    href={`/shop/${data?.Shop?.id}`}
                    className="text-lg font-medium"
                  >
                    {data?.Shop?.name || "Shop Name"}
                  </Link>

                  {/* Shop Ratings */}
                  <span className="block mt-1">
                    <Ratings rating={data?.Shop?.rating || 0} />
                  </span>

                  {/* Shop Location */}
                  <p className="text-gray-600 mt-1 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />{" "}
                    {data?.Shop?.address || "Location not available"}
                  </p>
                </div>
              </div>

              {/* Chat with Seller Button */}
              <button
                className="flex cursor-pointer items-center gap-2 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                onClick={() => router.push(`/inbox?shopId=${data?.Shop?.id}`)}
              >
                💬 Chat with Seller
              </button>

              <button className="w-full absolute cursor-pointer -right-1.25 -top-1.25 flex justify-end my-2 -mt-2.5">
                <X size={25} onClick={() => setOpen(false)} />
              </button>
            </div>
            <h3 className="text-xl font-semibold mt-3">{data?.title}</h3>
            <p className="mt-2 text-gray-700 whitespace-pre-wrap w-full">
              {data?.short_description}{" "}
            </p>
            {/* Brand */}
            {data?.brand && (
              <p className="mt-2">
                <strong>Brand: </strong> {data.brand}
              </p>
            )}
            {/* Color & Size Selection */}
            <div className="flex flex-col md:flex-row items-start gap-5 mt-4">
              {/* Color Options */}
              {data?.colors?.length > 0 && (
                <div>
                  <strong>Color:</strong>
                  <div className="flex gap-2 mt-1">
                    {data.colors.map((color: string, index: number) => (
                      <button
                        key={index}
                        className={`w-8 h-8 cursor-pointer rounded-full border-2 transition ${isSelected === color ? "border-gray-400 scale-110 shadow-md" : "border-transparent"}`}
                        onClick={() => setIsSelected(color)}
                        style={{ backgroundColor: color }}
                      ></button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Options */}
              {data?.sizes?.length > 0 && (
                <div>
                  <strong>Size:</strong>
                  <div className="flex gap-2 mt-1">
                    {data.sizes.map((size: string, index: number) => (
                      <button
                        key={index}
                        className={`min-w-8 h-8 px-2 inline-flex items-center justify-center cursor-pointer rounded-md transition ${isSizeSelected === size ? "bg-gray-800 text-white" : "bg-gray-300 text-black"}`}
                        onClick={() => setIsSizeSelected(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Price Section */}
            <div className="mt-5 flex items-center gap-4">
              <h3 className="text-2xl font-semibold text-gray-900">
                ${data?.sale_price}
              </h3>
              {data?.regular_price && (
                <h3 className="text-lg text-red-600 line-through">
                  ${data.regular_price}
                </h3>
              )}
            </div>
            <div className="mt-5 flex items-center gap-5">
              <div className="flex items-center rounded-md">
                <button
                  className="px-3 cursor-pointer py-1 bg-gray-300 hover:bg-gray-400 text-black font-semibold rounded-l-md"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                >
                  -
                </button>
                <span className="px-4 bg-gray-100 py-1">{quantity}</span>
                <button
                  className="px-3 py-1 cursor-pointer bg-gray-300 hover:bg-gray-400 text-black font-semibold rounded-r-md"
                  onClick={() => setQuantity((prev) => prev + 1)}
                >
                  +
                </button>
              </div>

              <button
                className={`flex items-center px-2 py-2 bg-[#ff5722] hover:bg-[#e64a19] text-white font-medium rounded-lg transition ${isInCart ? "cursor-not-allowed" : "cursor-pointer"}`}
                disabled={isInCart}
                onClick={() =>
                    isInCart
                      ? removeFromCart(
                          data.id,
                          user,
                          location,
                          deviceInfo,
                        )
                      : addToCart(
                          { ...data, quantity, selectedOptions: {
                            color: isSelected,
                            size: isSizeSelected
                          } },
                          user,
                          location,
                          deviceInfo,
                        )
                  }
              >
                <CartIcon size={18} className="mr-2" />
                Add to Cart
              </button>

              <button className="opacity-[.7] cursor-pointer">
                <Heart
                  size={30}
                  fill={isWishlisted ? "red" : "transparent"}
                  stroke={isWishlisted ? "red" : "#4B5563"}
                  onClick={() =>
                    isWishlisted
                      ? removeFromWishlist(
                          data.id,
                          user,
                          location,
                          deviceInfo,
                        )
                      : addToWishlist(
                          { ...data, quantity, selectedOptions: {
                            color: isSelected,
                            size: isSizeSelected
                          } },
                          user,
                          location,
                          deviceInfo,
                        )
                  }
                />
              </button>
            </div>
            <div className="mt-3">
              {data.stock > 0 ? (
                <span className="text-green-600 font-semibold">In Stock</span>
              ) : (
                <span className="text-red-600 font-semibold">Out of Stock</span>
              )}
            </div>{" "}
            <div className="mt-3 text-gray-600 text-sm">
              Estimated Dellivery:{" "}
              <strong>{estimatedDelivery.toDateString()}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
