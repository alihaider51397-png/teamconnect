import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function ProfileIndexPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  redirect(`/profile/${user.id}`);
}
