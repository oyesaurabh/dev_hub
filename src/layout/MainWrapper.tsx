"use client";

import MobileMenu from "@/layout/sidebar/MobileMenu";
import MobileNavbar from "@/layout/sidebar/MobileNavbar";
import LeftSidebar from "@/layout/sidebar/LeftSidebar";
import RightSidebar from "@/layout/sidebar/RightSidebar";
import PostButton from "@/components/page-components/PostButton";
import { usePathname } from "next/navigation";

const MainWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const isChatPage = pathname === "/chat";

  return (
    <>
      <main className="flex justify-center lg:w-[1200px] w-full mx-auto h-screen gap-4 overflow-visible">
        <div className="lg:w-[17%] md:w-[25%] w-full h-full hidden md:block md:pl-4">
          <LeftSidebar />
        </div>
        <div
          className={`relative w-full md:border-x md:border-zinc-700 overflow-y-auto overflow-x-visible scrollbar-hide ${
            isChatPage ? "md:flex-1" : "md:w-full lg:w-[53%]"
          }`}
        >
          {!isChatPage && <PostButton />}
          {children}
        </div>
        {!isChatPage && (
          <div className="lg:w-[30%] pr-4 w-full h-full overflow-y-auto overflow-x-visible scrollbar-hide md:hidden hidden lg:hidden xl:block">
            <RightSidebar />
          </div>
        )}
      </main>
      <MobileNavbar />
      <MobileMenu />
    </>
  );
};

export default MainWrapper;
