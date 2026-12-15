import ProductDetails from "@/component/modules/ProductDetails"
import axiosInstance from "@/utils/axiosInstance"
import { Metadata } from "next"

async function fetchProductDetails(slug: string) {
    const res = await axiosInstance.get(`/product/api/get-product/${slug}`)
    return res.data.product
}

export async function generateMetadata({params}: {params:{slug:string}}): Promise<Metadata> {
    const product = await fetchProductDetails(params.slug)

    return {
        title: `${product?.title} | Gshop Hub Marketplace`,
        description: product?.short_description || "Discover high-quality products on Gshop Hub Marketplace",
        openGraph: {
            title: product?.title,
            description: product?.short_description || "",
            images: [product?.images?.[0]?.url || "/default-image.jpg"],
            type: "website"
        },
        twitter: {
            card: "summary_large_image",
            title: product?.title,
            description: product?.short_description || "",
            images: [product?.images?.[0]?.url || "/default-image.jpg"],
        }
    }
}

export default async function productPage({params}: {params: {slug:string}}){
     const productDetails = await fetchProductDetails(params?.slug)
    return <ProductDetails productDetails={productDetails} />
}