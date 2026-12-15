"use client";
import { MoveRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  return (
    <div className="bg-[#115061] h-[85vh] flex flex-col justify-center w-full">
      <div className="md:w-[80%] w-[90%] m-auto md:flex h-full items-center">
        <div className="md:w-1/2">
          <p className="font-Roboto font-normal text-white pb-2 text-xl">
            Starting from 40$
          </p>
          <h1 className="text-white text-6xl font-extrabold font-Roboto">
            The best watch <br />
            Collection 2025
          </h1>
          <p className="font-Oregano text-3xl pt-4 text-white">
            Exclusive offer <span className="text-yellow-400">10%</span>
            {" "}off this week
          </p>
          <br />
          <button
            onClick={() => router.push("/products")}
            className="w-35 gap-2 font-semibold h-10 bg-amber-50 hover:bg-yellow-400 flex items-center justify-center rounded-md"
          >
            Shop Now <MoveRight />
          </button>
        </div>
        <div className="md:w-1/2 flex justify-center">
            <Image 
                src={"https://ik.imagekit.io/3rqt6nmcp/products/product-1796370848961_Gm-wj4_pY.jpg?updatedAt=1796370851132"}
                alt=""
                width={450}
                height={450}
                loading="eager"
                className="h-auto w-full max-w-[450px]"
            />
        </div>
      </div>
    </div>
  );
}
