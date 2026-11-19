import { AuthShell } from "@/components/admin/AuthShell";
import { ResetForm } from "@/components/admin/AuthForms";

export const metadata = { title: "নতুন পাসওয়ার্ড", robots: { index: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <AuthShell title="নতুন পাসওয়ার্ড সেট করুন">
      <ResetForm token={token} />
    </AuthShell>
  );
}
