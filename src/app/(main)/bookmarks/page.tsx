import Header from "./component/Header";
import GetBookmarks from "./component/GetBookmarks";
import PageHead from "@/components/page-components/Pagehead";

const page = () => {
  return (
    <>
      <PageHead title="Bookmarks | Devhub" />
      <Header />
      <GetBookmarks />
    </>
  );
};

export default page;
