import { Link } from "react-router-dom";
import { FileText, Upload, Clock, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import { documentsApi } from "@/lib/documents-api";
import type { Document } from "@/lib/documents-api";
import { useSession } from "@/lib/auth-client";
import { formatDistanceToNow } from "date-fns";

function DocumentCard({ doc }: { doc: Document }) {
  return (
    <Link to={`/documents/${doc.id}`}>
      <div className="p-5 rounded-xl bg-card border border-border/40 hover:border-primary/30 hover:bg-card/80 transition-all group cursor-pointer">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">{doc.title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{doc.fileName}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
              </span>
              {doc.pageCount > 0 && (
                <span className="text-xs text-muted-foreground">{doc.pageCount} pages</span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full ${doc.status === "ready" ? "bg-green-400/10 text-green-400" : "bg-yellow-400/10 text-yellow-400"}`}>
                {doc.status}
              </span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
        </div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { data: session } = useSession();
  const { data: documents, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.list(),
  });

  const name = session?.user?.name || session?.user?.email?.split("@")[0] || "there";

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold font-syne">
              Welcome, <span className="text-primary">{name}</span>
            </h1>
            <p className="text-muted-foreground mt-1">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>
          <Link to="/upload">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-2">
              <Upload className="h-4 w-4" />
              Upload lecture
            </Button>
          </Link>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold font-syne">Recent Documents</h2>
            {documents && documents.length > 0 && (
              <Link to="/documents" className="text-sm text-primary hover:text-primary/80 transition-colors">
                View all
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : documents && documents.length > 0 ? (
            <div className="space-y-3">
              {documents.slice(0, 6).map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-8 rounded-2xl border-2 border-dashed border-border/40">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5">
                <BookOpen className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold font-syne mb-2">No documents yet</h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
                Upload your first lecture PDF to get started with AI-powered study tools.
              </p>
              <Link to="/upload">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  <Upload className="h-4 w-4" />
                  Upload your first lecture
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
