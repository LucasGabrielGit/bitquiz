import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AdminDashboard } from "@/components/admin-dashboard";
import { verifyAdminSession } from "@/lib/admin-auth";

async function AdminContent() {
  const identity = await verifyAdminSession();

  if (!identity.authorized) {
    redirect("/");
  }

  return (
    <AdminDashboard
      adminLabel={identity.githubHandle ?? identity.email ?? "Admin"}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F17] text-[#F9FAFB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-md rounded-3xl border border-[#1F2937] bg-[#111827] p-8 text-center text-sm text-[#9CA3AF]">
              Validando credenciais administrativas...
            </div>
          }
        >
          <AdminContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
