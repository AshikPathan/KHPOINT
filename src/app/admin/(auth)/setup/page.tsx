import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/AuthShell";
import { SetupForm } from "@/components/admin/AuthForms";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";

export const metadata = { title: "প্রথম সেটআপ", robots: { index: false } };

export default async function SetupPage() {
  await dbConnect();
  if ((await User.countDocuments()) > 0) redirect("/admin/login");
  return (
    <AuthShell title="প্রথম সেটআপ" subtitle="KH POINT-এর প্রধান অ্যাডমিন অ্যাকাউন্ট তৈরি করুন">
      <SetupForm needsKey={Boolean(process.env.SETUP_KEY) || process.env.NODE_ENV === "production"} />
    </AuthShell>
  );
}
