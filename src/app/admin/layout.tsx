// অ্যাডমিন প্যানেল সবসময় সর্বশেষ তথ্য দেখায় (লগইন লাগে, তাই ক্যাশ করা হয় না)
export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
