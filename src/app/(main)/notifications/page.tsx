import Header from "./component/Header";
import GetNotification from "./component/GetNotification";
import PageHead from "@/components/page-components/Pagehead";

const page = () => {
  return (
    <>
      <PageHead title="Notifications | Devhub" />
      <Header />
      <GetNotification />
    </>
  );
};

export default page;
