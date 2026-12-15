"use client";

import { navItems } from "@/configs/constants";
import { AlignLeft, ChevronDown, HeartIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProfileIcon } from "../icons/ProfileIcon";
import CartIcon from "../icons/CartIcon";
import useUser from "@/hooks/useUser";
import { useStore } from "@/store/zustandStore";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/utils/axiosInstance";
import { useRouter } from "next/navigation";

export default function HeaderBottom() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const wishlist = useStore((state:any) => state.wishlist)
  const cart = useStore((state: any) => state.cart)

  const { user, isLoading } = useUser();
  const {data} = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await axiosInstance.get("/product/api/get-categories")
      return res.data
    },
    staleTime: 1000 * 60 * 30
  })

  // Tracking scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={`w-full transition-all duration-300 ${isSticky ? "fixed top-0 left-0 z-100 bg-white shadow-lg" : "relative"}`}
    >
      <div
        className={`w-[80%] relative m-auto flex items-center justify-between ${isSticky ? "pt-3" : "py-0"}`}
      >
        {/* All Dropdown */}
        <div
          className={`w-65 ${isSticky && "-mb-2"} cursor-pointer flex items-center justify-between px-5 h-12.5 bg-[#252627]`}
          onClick={() => setShow(!show)}
        >
          <div className="flex items-center gap-2">
            <AlignLeft color="white" />
            <span className="text-white font-medium">All Departments</span>
          </div>
          <ChevronDown color="white" />
        </div>

        {/* Dropdown Menu */}
        {show && (
          <div
            className={`absolute left-0 ${isSticky ? "top-17.5" : "top-12.5"} w-65 max-h-100 overflow-y-auto bg-white shadow-amber-50`}
          >
            {data?.categories?.length > 0 ? (
              data.categories.map((cat: string) => {
                const subCategories: string[] =
                  data.subCategories?.[cat] ?? []
                const hasSub = subCategories.length > 0
                const isExpanded = expandedCategory === cat
                
                return (
                  <div key={cat} className="relative">
                    <button
                      type="button"
                      className="w-full h-12.5 px-4 flex items-center justify-between text-left text-gray-700 hover:bg-gray-100"
                      onClick={() => {
                        if(hasSub) {
                          setExpandedCategory((prev) => prev === cat ? null : cat)
                        } else {
                          setShow(false)
                          router.push(`/products?category=${encodeURIComponent(cat)}`)
                        }
                      }} 
                    >
                      <span className="font-medium">{cat}</span>
                      {hasSub && (
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      )}
                    </button>

                    {isExpanded && hasSub && (
                      <div className="border-t border-gray-100 bg-gray-50">
                        {subCategories.map((subCategory: string) => (
                          <button
                            type="button"
                            key={subCategory}
                            className="w-full px-8 py-2.5 text-left text-sm text-gray-600 hover:bg-gray-100"
                            onClick={() => {
                              setShow(false)
                              setExpandedCategory(null)
                              router.push(
                                `/products?category=${encodeURIComponent(cat)}&subcategory=${encodeURIComponent(subCategory)}`
                              )
                            }}
                          >
                            {subCategory}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })
            ) : (
              <div className="px-4 py-3 text-gray-500">
                No categories available
              </div>
            )}
          </div>
        )}

        {/* Navigation links */}
        <div className="flex items-center">
          {navItems.map((i: NavItemsTypes, index: number) => (
            <Link
              href={i.href}
              className="px-5 font-medium text-lg text-gray-700 hover:text-blue-500"
              key={index}
            >
              {i.title}
            </Link>
          ))}
        </div>

        <div>
          {isSticky && (
            <div className="flex items-center gap-8 text-gray-900">
              <div className="flex items-center gap-2">
                {!isLoading && user ? (
                  <>
                    <Link
                      href="/profile"
                      className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#06111b1a]"
                    >
                      <ProfileIcon />
                    </Link>
                    <Link href="/profile">
                      <span className="block font-medium">Hello,</span>
                      <span className="font-semibold">
                        {user?.name?.split(" ")[0]}
                      </span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#06111b1a]"
                    >
                      <ProfileIcon />
                    </Link>
                    <Link href="/login">
                      <span className="block font-medium">Hello,</span>
                      <span className="font-semibold">
                        {isLoading ? "..." : "Sign In"}
                      </span>
                    </Link>
                  </>
                )}
              </div>
              <div className="flex items-center gap-5">
                <Link href={"/wishlist"} className="relative">
                  <HeartIcon />
                  <div className="w-6 h-6 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute -top-2.5 -right-2.5">
                    <span className="text-white font-medium text-sm">{wishlist?.length}</span>
                  </div>
                </Link>
              </div>
              <div className="flex items-center gap-5">
                <Link href={"/cart"} className="relative">
                  <CartIcon size={28} className="text-gray-700" />
                  <div className="w-6 h-6 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute -top-2.5 -right-2.5">
                    <span className="text-white font-medium text-sm">{cart?.length}</span>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
