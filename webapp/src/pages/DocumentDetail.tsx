import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FileText, Sparkles, Layers, BookOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi } from "@/lib/documents-api";
import { SummaryTab } from "@/components/document/SummaryTab";
import { FlashcardsTab } from "@/components/document/FlashcardsTab";
import { QuizTab } from "@/components/document/QuizTab";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: document, isLoading } = useQuery({
    queryKey: ["documents", id],
    queryFn: () => documentsApi.get(id!),
    enabled: !!id,
  });

  const summaryMutation = useMutation({
    mutationFn: ({ type }: { type: string }) => documentsApi.generateSummary(id!, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", id] });
      toast.success("Summary generated!");
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed to generate summary"),
  });

  const flashcardsMutation = useMutation({
    mutationFn: () => documentsApi.generateFlashcards(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", id] });
      toast.success("Flashcards generated!");
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed to generate flashcards"),
  });

  const quizMutation = useMutation({
    mutationFn: ({ questionCount }: { questionCount: number }) => documentsApi.generateQuiz(id!, questionCount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", id] });
      toast.success("Quiz generated!");
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Failed to generate quiz"),
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-40 w-full rounded-xl mb-6" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!document) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Document not found.</p>
          <Link to="/dashboard" className="text-primary hover:underline mt-4 block">Back to dashboard</Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>

        <div className="p-6 rounded-2xl bg-card border border-border/40 mb-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold font-syne truncate">{document.title}</h1>
              <p className="text-muted-foreground text-sm mt-0.5">{document.fileName}</p>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {document.pageCount > 0 && (
                  <span className="text-xs text-muted-foreground">{document.pageCount} pages</span>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(document.createdAt), { addSuffix: true })}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-400/10 text-green-400">
                  {document.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="summary">
          <TabsList className="grid w-full grid-cols-3 bg-card border border-border/40 rounded-xl p-1 mb-6 h-auto">
            <TabsTrigger value="summary" className="rounded-lg flex items-center gap-2 py-2.5 data-[state=active]:bg-secondary data-[state=active]:text-foreground">
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Summary</span>
            </TabsTrigger>
            <TabsTrigger value="flashcards" className="rounded-lg flex items-center gap-2 py-2.5 data-[state=active]:bg-secondary data-[state=active]:text-foreground">
              <Layers className="h-4 w-4" />
              <span className="hidden sm:inline">Flashcards</span>
              {document.flashcards.length > 0 && (
                <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">{document.flashcards.length}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="quiz" className="rounded-lg flex items-center gap-2 py-2.5 data-[state=active]:bg-secondary data-[state=active]:text-foreground">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Quiz</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <SummaryTab
              summaries={document.summaries}
              onGenerate={(type) => summaryMutation.mutate({ type })}
              isGenerating={summaryMutation.isPending}
              generatingType={summaryMutation.variables?.type}
            />
          </TabsContent>

          <TabsContent value="flashcards">
            <FlashcardsTab
              flashcards={document.flashcards}
              onGenerate={() => flashcardsMutation.mutate()}
              isGenerating={flashcardsMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="quiz">
            <QuizTab
              quizzes={document.quizzes}
              onGenerate={(count) => quizMutation.mutate({ questionCount: count })}
              isGenerating={quizMutation.isPending}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
