import { AuthShell } from "@/components/admin/AuthShell";
import { ForgotForm } from "@/components/admin/AuthForms";

export const metadata = { title: "পাসওয়ার্ড ভুলে গেছেন", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="পাসওয়ার্ড ভুলে গেছেন?" subtitle="আপনার ইমেইলে পাসওয়ার্ড রিসেটের লিংক পাঠানো হবে">
      <ForgotForm />
    </AuthShell>
  );
}
