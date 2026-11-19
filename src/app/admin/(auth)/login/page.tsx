import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/AuthShell";
import { LoginForm } from "@/components/admin/AuthForms";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { getAdmin } from "@/lib/auth";

export const metadata = { title: "অ্যাডমিন লগইন", robots: { index: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  await dbConnect();
  if ((await User.countDocuments()) === 0) redirect("/admin/setup");
  return (
    <AuthShell title="অ্যাডমিন লগইন" subtitle="অ্যাডমিন প্যানেলে ঢুকতে লগইন করুন">
      <LoginForm />
    </AuthShell>
  );
}
