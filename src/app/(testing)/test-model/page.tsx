import { notFound } from "next/navigation";
import { ModelTester } from "@/components/chat/ModelTester";

const Page = () => {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="flex flex-1 items-start justify-center p-6">
      <ModelTester />
    </div>
  );
};

export default Page;
