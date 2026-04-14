import { useNavigate } from "react-router-dom";
import { Mail, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useSession, signOut } from "@/lib/auth-client";
import { useQuery } from "@tanstack/react-query";
import { documentsApi } from "@/lib/documents-api";
import { toast } from "sonner";

export default function Profile() {
  const { data: session } = useSession();
  const navigate = useNavigate();
  const { data: documents } = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.list(),
  });

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/login");
  };

  const user = session?.user;
  const totalDocs = documents?.length ?? 0;

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold font-syne mb-8">Profile</h1>

        <div className="p-6 rounded-2xl bg-card border border-border/40 mb-6">
          <div className="flex items-center gap-5 mb-6">
            <div className="h-16 w-16 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
              <span className="text-2xl font-bold text-accent">
                {user?.name?.charAt(0).toUpperCase() ?? user?.email?.charAt(0).toUpperCase() ?? "?"}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold font-syne">{user?.name ?? "Student"}</h2>
              <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-0.5">
                <Mail className="h-3.5 w-3.5" />
                {user?.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-secondary/50 text-center">
              <p className="text-2xl font-bold font-syne text-primary">{totalDocs}</p>
              <p className="text-xs text-muted-foreground mt-1">Documents uploaded</p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/50 text-center">
              <p className="text-2xl font-bold font-syne text-accent">Free</p>
              <p className="text-xs text-muted-foreground mt-1">Current plan</p>
            </div>
          </div>
        </div>

        <Button
          onClick={handleSignOut}
          variant="outline"
          className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </DashboardLayout>
  );
}
