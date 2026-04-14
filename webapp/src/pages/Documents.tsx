import { Link } from "react-router-dom";
import { FileText, Upload, Trash2, ChevronRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi } from "@/lib/documents-api";
import type { Document } from "@/lib/documents-api";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export default function DocumentsPage() {
  const queryClient = useQueryClient();
  const { data: documents, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document deleted");
    },
    onError: () => toast.error("Failed to delete document"),
  });

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (confirm("Delete this document? This will also remove all summaries, flashcards, and quizzes.")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold font-syne">My Documents</h1>
            <p className="text-muted-foreground mt-1">{documents?.length ?? 0} documents total</p>
          </div>
          <Link to="/upload">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-2">
              <Upload className="h-4 w-4" />
              Upload
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
          </div>
        ) : documents && documents.length > 0 ? (
          <div className="space-y-3">
            {documents.map((doc: Document) => (
              <Link key={doc.id} to={`/documents/${doc.id}`}>
                <div className="p-5 rounded-xl bg-card border border-border/40 hover:border-primary/30 transition-all group flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">{doc.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
                      </span>
                      {doc.pageCount > 0 && <span className="text-xs text-muted-foreground">{doc.pageCount} pages</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(e, doc.id)}
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 rounded-2xl border-2 border-dashed border-border/40">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-bold font-syne mb-2">No documents yet</h3>
            <p className="text-muted-foreground text-sm mb-6">Upload your first lecture PDF to get started.</p>
            <Link to="/upload">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                <Upload className="h-4 w-4" /> Upload
              </Button>
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
