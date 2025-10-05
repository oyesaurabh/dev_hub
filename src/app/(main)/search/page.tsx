"use client";
import { useState } from "react";
import { Header, UserList } from "./component";
import { PageHead } from "@/components/page-components";

export default function Search() {
  const [user, setUser] = useState("");
  const handleSearch = () => {
    try {
    } catch (error) {
    } finally {
    }
  };
  return (
    <>
      <PageHead title="Bookmarks | Devhub" />
      <Header user={user} setUser={setUser} handleSearch={handleSearch} />
      <UserList />
    </>
  );
}
