import { redirect } from "next/navigation";
import { connection } from "next/server";


export default async function Page() {
  // Create dynamic uuid on every request.
  // Otherwise uuid is made at BUILD time and shared by everyone 
  await connection();
  redirect(`/chat/${crypto.randomUUID()}`);
};

