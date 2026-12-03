import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdminClient from "./AdminClient";

export const metadata: Metadata = pageMeta({
  title: "Admin – Lottery Sambad",
  description: "Admin dashboard for Lottery Sambad: sign in to manage results, review pending verification and check automation logs.",
  path: "/admin",
});

export default function AdminPage() {
  return (
    <div>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Admin" }]} />
      <h1 className="text-3xl font-extrabold tracking-tight text-navy md:text-4xl">Admin Dashboard</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Manage Lottery Sambad results. Only signed-in admin accounts can publish or edit results, and every
        result must be verified against the official sheet before it is shown as published.
      </p>
      <div className="mt-6">
        <AdminClient />
      </div>
    </div>
  );
}
