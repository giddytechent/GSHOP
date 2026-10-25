"use client";
import Box from "@/components/Box";
import useSeller from "@/hooks/useSeller";
import useSidebar from "@/hooks/useSidebar";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "./SidebarStyle";
import Link from "next/link";
import Logo from "../logo/logo";

export default function SidebarWrapper() {
  const { activeSidebar, setActiveSidebar } = useSidebar();
  const pathName = usePathname();
  const { seller } = useSeller();

  console.log(seller)

  useEffect(() => {
    setActiveSidebar(pathName);
  }, [pathName, setActiveSidebar]);

  const getIconColor = (route:string) => activeSidebar === route ? "#0085ff" : "#969696"
  return (
  <Box
  css={{
    height: "100vh",
    zIndex: 202,
    position: "sticky",
    padding: "8px",
    top:"0",
    overflow: "scroll",
    scrollbarWidth: "none"
  }}
  className="sidebar-wrapper"
  >
    <Sidebar.Header>
      <Box>
        <Link href={"/"} className="flex justify-center text-center gap-2">
        <Logo width={60} color="#0D1B2A"/>
        <Box>
          <h3 className="text-xl font-medium text-[#ecedee]">{seller?.shop?.name}</h3>
        </Box>
        </Link>
      </Box>
    </Sidebar.Header>
  </Box>)
}
