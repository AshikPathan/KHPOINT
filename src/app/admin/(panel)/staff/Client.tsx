"use client";
import { EntityManager } from "@/components/admin/EntityManager";
import { StatusPill } from "@/components/admin/ui";
import { PERMISSIONS } from "@/lib/permissions";
import { bnDate } from "@/lib/format";

type Row = { _id: string; name: string; email: string; role: string; permissions: string[]; isActive: boolean; lastLoginAt?: string } & Record<string, unknown>;

export function StaffClient({ items, meId }: { items: Row[]; meId: string }) {
  return (
    <EntityManager<Row>
      title="অ্যাডমিন ও স্টাফ"
      subtitle="অ্যাডমিন সব কিছু করতে পারে। স্টাফ শুধু যে অংশের অনুমতি দেবেন সেটুকু।"
      endpoint="/api/admin/staff"
      items={items}
      noun="স্টাফ"
      newLabel="নতুন স্টাফ"
      wide
      defaults={{ name: "", email: "", password: "", role: "staff", permissions: ["dashboard", "orders"], isActive: true }}
      toForm={(u) => ({ name: u.name, email: u.email, password: "", role: u.role, permissions: u.permissions, isActive: u.isActive })}
      fields={[
        { key: "name", label: "নাম", required: true },
        { key: "email", label: "ইমেইল", type: "email", required: true },
        { key: "password", label: "পাসওয়ার্ড", type: "password", hint: "নতুন স্টাফের জন্য আবশ্যক। এডিটের সময় খালি রাখলে আগেরটাই থাকবে।" },
        { key: "role", label: "ভূমিকা", type: "select", options: [{ value: "staff", label: "স্টাফ" }, { value: "admin", label: "অ্যাডমিন (সব অনুমতি)" }] },
        { key: "permissions", label: "অনুমতি (শুধু স্টাফের জন্য)", type: "checkboxes", options: Object.entries(PERMISSIONS).map(([value, label]) => ({ value, label })) },
        { key: "isActive", label: "অ্যাকাউন্ট চালু", type: "toggle" },
      ]}
      columns={[
        { label: "নাম", render: (u) => <span className="font-medium">{u.name}{u._id === meId && <span className="ml-2 text-xs text-brand">(আপনি)</span>}<span className="block text-xs text-gray-500">{u.email}</span></span> },
        { label: "ভূমিকা", render: (u) => (u.role === "admin" ? "অ্যাডমিন" : "স্টাফ") },
        { label: "অনুমতি", render: (u) => (u.role === "admin" ? "সব" : u.permissions.map((p) => PERMISSIONS[p as keyof typeof PERMISSIONS]).filter(Boolean).join(", ") || "—"), className: "max-w-xs text-xs" },
        { label: "শেষ লগইন", render: (u) => (u.lastLoginAt ? bnDate(u.lastLoginAt, true) : "—") },
        { label: "অবস্থা", render: (u) => <StatusPill active={u.isActive} /> },
      ]}
    />
  );
}
