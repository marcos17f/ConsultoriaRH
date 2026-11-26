import { AuthProvider } from "@/components/admin/AuthProvider";
import { Shell } from "@/components/admin/Shell";
import { ToastProvider } from "@/components/admin/Toast";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <Shell>{children}</Shell>
      </AuthProvider>
    </ToastProvider>
  );
}
