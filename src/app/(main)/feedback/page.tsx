import React from "react";
import Header from "./component/Header";
import GetFeedbacks from "./component/GetFeedbacks";
import PageHead from "@/components/page-components/Pagehead";

const page = () => {
  return (
    <>
      <PageHead title="Feedback | Devhub" />
      <Header />
      <GetFeedbacks />
    </>
  );
};

export default page;
