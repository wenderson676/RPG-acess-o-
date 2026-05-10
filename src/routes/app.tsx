import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/app")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("human-ascension-v1");
      const onboarded = raw ? JSON.parse(raw)?.state?.onboarded : false;
      if (!onboarded) throw redirect({ to: "/onboarding" });
    } catch (e) {
      if ((e as { isRedirect?: boolean })?.isRedirect) throw e;
      throw redirect({ to: "/onboarding" });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      <Outlet />
      <BottomNav />
    </div>
  );
}
