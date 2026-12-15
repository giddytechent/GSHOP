"use client"

import { Search } from "lucide-react";
import Link from "next/link";
import { ProfileIcon } from "../icons/ProfileIcon";
import HeartIcon from "../icons/HeartIcon";
import CartIcon from "../icons/CartIcon";
import HeaderBottom from "./HeaderBottom";
import useUser from "@/hooks/useUser";
import { useStore } from "@/store/zustandStore";
import { useState } from "react";
import axiosInstance from "@/utils/axiosInstance";

export default function Header() {
    const {user, isLoading} = useUser()

    const wishlist = useStore((state: any) => state.wishlist)
    const cart = useStore((state: any) => state.cart)

    const [searchQuery,setSearchQuery] = useState("")
    const [suggestions, setSuggestions] = useState<any[]>([])
    const [loadingSuggestions, setLoadingSuggestions] = useState(false)

    const handleSearchClick = async () => {
        const query = searchQuery.trim()
        if(!query) {
            setSuggestions([])
            return
        }
        setLoadingSuggestions(true)

        try {
            const res = await axiosInstance.get(
                `/product/api/search-products?q=${encodeURIComponent(query)}`
            )
            setSuggestions(res.data.products.slice(0, 10))
        } catch (err) {
            setSuggestions([])
            console.error("Failed to find products", err)
        } finally {
            setLoadingSuggestions(false)
        }
    }
    return (
        <div className="w-full bg-white">
            <div className="w-[80%] py-5 m-auto flex items-center justify-between">
                <div>
                    <Link href="/">
                        <span className="text-2xl text-gray-900 font-semibold">Gshop</span>
                    </Link>
                </div>
                <div className="w-[50%] relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                handleSearchClick()
                            }
                        }}
                        placeholder="Search for products..."
                        className="w-full px-4 font-Poppins font-medium border-[2.5px] border-[#252627] outline-none h-13.75 text-gray-700"
                    />
                    <button
                        type="button"
                        onClick={handleSearchClick}
                        className="w-15 cursor-pointer flex items-center justify-center h-13.75 bg-[#252627] absolute top-0 right-0"
                    >
                        <Search color="#fff" />
                    </button>

                    {(loadingSuggestions || suggestions.length > 0) && (
                        <div className="absolute top-full left-0 z-50 w-full max-h-100 overflow-y-auto border border-gray-200 bg-white shadow-lg">
                            {loadingSuggestions ? (
                                <div className="px-4 py-3 text-sm text-gray-500">
                                    Searching...
                                </div>
                            ) : (
                                suggestions.map((product) => (
                                    <Link
                                        key={product.id}
                                        href={`/products?search=${encodeURIComponent(searchQuery.trim())}`}
                                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100"
                                    >
                                        {product.images?.[0]?.url && (
                                            <img
                                                src={product.images[0].url}
                                                alt={product.title}
                                                className="h-12 w-12 object-cover"
                                            />
                                        )}
                                        <div>
                                            <p className="font-medium text-gray-800">{product.title}</p>
                                            <p className="text-sm text-gray-500">
                                                {product.category}
                                                {product.subCategory ? ` / ${product.subCategory}` : ""}
                                            </p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    )}

                </div>
                <div className="flex items-center gap-8 text-gray-900">
                    <div className="flex items-center gap-2">
                        {!isLoading && user ? (
                            <>
                            <Link href="/profile"
                            className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#06111b1a]"
                        >
                            <ProfileIcon />
                        </Link>
                        <Link href="/profile">
                            <span className="block font-medium">
                                Hello,
                            </span>
                            <span className="font-semibold">{user?.name?.split(" ")[0]}</span>
                        </Link>
                        </>
                        ):(
                            <>
                            <Link href="/login"
                            className="border-2 w-12.5 h-12.5 flex items-center justify-center rounded-full border-[#06111b1a]"
                        >
                            <ProfileIcon />
                        </Link>
                        <Link href="/login">
                            <span className="block font-medium">
                                Hello,
                            </span>
                            <span className="font-semibold">{isLoading ? "..." : "Sign In"}</span>
                        </Link>
                        </>
                        )}

                    </div>
                    <div className="flex items-center gap-5">
                        <Link
                            href={"/wishlist"}
                            className="relative"
                        >
                            <HeartIcon />
                            <div className="w-6 h-6 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute -top-2.5 -right-2.5">
                                <span className="text-white font-medium text-sm">{wishlist?.length}</span>
                            </div>
                        </Link>
                    </div>
                    <div className="flex items-center gap-5">
                        <Link
                            href={"/cart"}
                            className="relative"
                        >
                            <CartIcon
                                size={28}
                                className="text-gray-700"
                            />
                            <div className="w-6 h-6 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute -top-2.5 -right-2.5">
                                <span className="text-white font-medium text-sm">{cart?.length}</span>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
            <div className="border-b border-b-[#999999938]" />
                <HeaderBottom />
        </div>
    );
}