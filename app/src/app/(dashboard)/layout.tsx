import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AccountProvider } from "@/contexts/account-context";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch ad accounts to get the default account ID
  const { data: adAccounts } = await supabase
    .from("ad_accounts")
    .select("id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  const defaultAccountId = adAccounts?.[0]?.id || null;

  return (
    <AccountProvider defaultAccountId={defaultAccountId}>
      <DashboardShell>
        {children}
      </DashboardShell>
    </AccountProvider>
  );
}
