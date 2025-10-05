"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import MenuButton from "@/layout/MenuButton";

type props = {
  user: string;
  setUser: (value: string) => void;
  handleSearch: () => void;
};
const Header = ({ user, setUser, handleSearch }: props) => {
  return (
    <div className="flex w-full select-none justify-between items-center border-b h-[60px] border-zinc-700 sticky top-0 bg-black px-4 z-10">
      <div className="flex items-center gap-4">
        <MenuButton />
      </div>
      <div className="flex items-center gap-2 w-full ml-8">
        <div className="relative flex-1">
          <Input
            value={user}
            placeholder="Search..."
            onChange={(e: any) => setUser(e.target.value)}
          />
        </div>
        <Button variant="secondary" onClick={handleSearch}>
          <Search className="" />
        </Button>
      </div>
    </div>
  );
};

export default Header;
