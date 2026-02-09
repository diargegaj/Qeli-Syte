import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, ArrowLeft, Newspaper, FolderOpen, LogOut, Rss, Play, Square, RefreshCw, RotateCcw, X, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { sq } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import type { ArticleWithCategory, Category, SourceArticle } from "@shared/schema";

type Tab = "articles" | "categories" | "pipeline";

interface PipelineStatus {
  cronRunning: boolean;
  total: number;
  fetched: number;
  processing: number;
  published: number;
  errors: number;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("articles");
  const [deleteArticleId, setDeleteArticleId] = useState<string | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<string | null>(null);
  const { toast } = useToast();
  const { logout } = useAdminAuth();

  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles"],
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const deleteArticleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/articles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({ title: "Artikulli u fshi me sukses" });
      setDeleteArticleId(null);
    },
    onError: () => {
      toast({ title: "Gabim gjatë fshirjes", variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "Kategoria u fshi me sukses" });
      setDeleteCategoryId(null);
    },
    onError: () => {
      toast({ title: "Gabim gjatë fshirjes", variant: "destructive" });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-admin-title">
                Paneli i Administratorit
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => logout()}
                data-testid="button-logout"
                title="Dil"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          <Button
            variant={activeTab === "articles" ? "default" : "outline"}
            onClick={() => setActiveTab("articles")}
            className="gap-2"
            data-testid="button-tab-articles"
          >
            <Newspaper className="h-4 w-4" />
            Artikujt
          </Button>
          <Button
            variant={activeTab === "categories" ? "default" : "outline"}
            onClick={() => setActiveTab("categories")}
            className="gap-2"
            data-testid="button-tab-categories"
          >
            <FolderOpen className="h-4 w-4" />
            Kategoritë
          </Button>
          <Button
            variant={activeTab === "pipeline" ? "default" : "outline"}
            onClick={() => setActiveTab("pipeline")}
            className="gap-2"
            data-testid="button-tab-pipeline"
          >
            <Rss className="h-4 w-4" />
            Pipeline RSS
          </Button>
        </div>

        {activeTab === "articles" && (
          <section data-testid="section-articles">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-foreground">Artikujt</h2>
              <Link href="/admin/artikull/i-ri">
                <Button className="gap-2" data-testid="button-new-article">
                  <Plus className="h-4 w-4" />
                  Artikull i Ri
                </Button>
              </Link>
            </div>

            {articlesLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Card key={i} className="p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="w-20 h-20 rounded-md flex-shrink-0" />
                      <div className="flex-1">
                        <Skeleton className="h-5 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : articles && articles.length > 0 ? (
              <div className="space-y-4">
                {articles.map((article) => (
                  <Card
                    key={article.id}
                    className="p-4"
                    data-testid={`card-admin-article-${article.id}`}
                  >
                    <div className="flex items-start gap-4">
                      {article.imageUrl && (
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          className="w-20 h-20 object-cover rounded-md flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-foreground line-clamp-1">
                              {article.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-muted-foreground">
                              <Badge variant="outline">
                                {article.category.name}
                              </Badge>
                              {article.featured && (
                                <Badge variant="secondary">
                                  E veçantë
                                </Badge>
                              )}
                              <span>
                                {article.publishedAt &&
                                  format(new Date(article.publishedAt), "d MMM yyyy", {
                                    locale: sq,
                                  })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Link href={`/admin/artikull/${article.id}`}>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-edit-article-${article.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteArticleId(article.id)}
                              data-testid={`button-delete-article-${article.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nuk ka artikuj ende</p>
                <Link href="/admin/artikull/i-ri">
                  <Button className="mt-4 gap-2">
                    <Plus className="h-4 w-4" />
                    Krijo Artikullin e Parë
                  </Button>
                </Link>
              </Card>
            )}
          </section>
        )}

        {activeTab === "pipeline" && <PipelineSection />}

        {activeTab === "categories" && (
          <section data-testid="section-categories">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-bold text-foreground">Kategoritë</h2>
              <Link href="/admin/kategori/e-re">
                <Button className="gap-2" data-testid="button-new-category">
                  <Plus className="h-4 w-4" />
                  Kategori e Re
                </Button>
              </Link>
            </div>

            {categoriesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="p-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </Card>
                ))}
              </div>
            ) : categories && categories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((category) => (
                  <Card
                    key={category.id}
                    className="p-4"
                    data-testid={`card-admin-category-${category.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-foreground">{category.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">/{category.slug}</p>
                        {category.description && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Link href={`/admin/kategori/${category.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            data-testid={`button-edit-category-${category.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteCategoryId(category.id)}
                          data-testid={`button-delete-category-${category.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nuk ka kategori ende</p>
                <Link href="/admin/kategori/e-re">
                  <Button className="mt-4 gap-2">
                    <Plus className="h-4 w-4" />
                    Krijo Kategorinë e Parë
                  </Button>
                </Link>
              </Card>
            )}
          </section>
        )}
      </div>

      <AlertDialog open={!!deleteArticleId} onOpenChange={() => setDeleteArticleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Jeni të sigurt?</AlertDialogTitle>
            <AlertDialogDescription>
              Ky veprim nuk mund të zhbëhet. Artikulli do të fshihet përgjithmonë.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Anulo</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteArticleId && deleteArticleMutation.mutate(deleteArticleId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Fshi
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteCategoryId} onOpenChange={() => setDeleteCategoryId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Jeni të sigurt?</AlertDialogTitle>
            <AlertDialogDescription>
              Ky veprim nuk mund të zhbëhet. Kategoria do të fshihet përgjithmonë.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anulo</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteCategoryId && deleteCategoryMutation.mutate(deleteCategoryId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Fshi
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PipelineSection() {
  const { toast } = useToast();

  const { data: status, isLoading: statusLoading } = useQuery<PipelineStatus>({
    queryKey: ["/api/admin/pipeline/status"],
    refetchInterval: 10000,
  });

  const { data: sources, isLoading: sourcesLoading } = useQuery<SourceArticle[]>({
    queryKey: ["/api/admin/pipeline/sources"],
    refetchInterval: 15000,
  });

  const runPipelineMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/pipeline/run");
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/sources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({ title: `Pipeline: ${data.fetched} marrë, ${data.processed} procesuar` });
    },
    onError: () => {
      toast({ title: "Gabim gjatë ekzekutimit", variant: "destructive" });
    },
  });

  const startCronMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/pipeline/cron/start");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/status"] });
      toast({ title: "Cron i startuar" });
    },
  });

  const stopCronMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/pipeline/cron/stop");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/status"] });
      toast({ title: "Cron i ndalur" });
    },
  });

  const retryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/admin/pipeline/sources/${id}/retry`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/sources"] });
      toast({ title: "Artikulli u rikthye" });
    },
  });

  const skipMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/pipeline/sources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pipeline/sources"] });
      toast({ title: "Artikulli u anashkalua" });
    },
  });

  const statusBadge = (s: string) => {
    switch (s) {
      case "fetched": return <Badge variant="outline" data-testid={`badge-status-${s}`}>I marrë</Badge>;
      case "processing": return <Badge variant="secondary" data-testid={`badge-status-${s}`}>Duke procesuar</Badge>;
      case "published": return <Badge data-testid={`badge-status-${s}`}>I publikuar</Badge>;
      case "error": return <Badge variant="destructive" data-testid={`badge-status-${s}`}>Gabim</Badge>;
      case "skipped": return <Badge variant="outline" data-testid={`badge-status-${s}`}>Anashkaluar</Badge>;
      default: return <Badge variant="outline">{s}</Badge>;
    }
  };

  return (
    <section data-testid="section-pipeline">
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h2 className="text-2xl font-bold text-foreground">Pipeline RSS</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={() => runPipelineMutation.mutate()}
            disabled={runPipelineMutation.isPending}
            className="gap-2"
            data-testid="button-run-pipeline"
          >
            <RefreshCw className={`h-4 w-4 ${runPipelineMutation.isPending ? "animate-spin" : ""}`} />
            {runPipelineMutation.isPending ? "Duke ekzekutuar..." : "Ekzekuto tani"}
          </Button>
          {status?.cronRunning ? (
            <Button
              variant="outline"
              onClick={() => stopCronMutation.mutate()}
              className="gap-2"
              data-testid="button-stop-cron"
            >
              <Square className="h-4 w-4" />
              Ndalo Cron
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => startCronMutation.mutate()}
              className="gap-2"
              data-testid="button-start-cron"
            >
              <Play className="h-4 w-4" />
              Starto Cron
            </Button>
          )}
        </div>
      </div>

      {statusLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-4 w-24" />
            </Card>
          ))}
        </div>
      ) : status && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card className="p-4" data-testid="card-status-total">
            <div className="text-2xl font-bold text-foreground">{status.total}</div>
            <div className="text-sm text-muted-foreground">Totali</div>
          </Card>
          <Card className="p-4" data-testid="card-status-fetched">
            <div className="text-2xl font-bold text-foreground">{status.fetched}</div>
            <div className="text-sm text-muted-foreground">Të marrë</div>
          </Card>
          <Card className="p-4" data-testid="card-status-processing">
            <div className="text-2xl font-bold text-foreground">{status.processing}</div>
            <div className="text-sm text-muted-foreground">Duke procesuar</div>
          </Card>
          <Card className="p-4" data-testid="card-status-published">
            <div className="text-2xl font-bold text-foreground">{status.published}</div>
            <div className="text-sm text-muted-foreground">Të publikuar</div>
          </Card>
          <Card className="p-4" data-testid="card-status-errors">
            <div className="text-2xl font-bold text-foreground">{status.errors}</div>
            <div className="text-sm text-muted-foreground">Gabime</div>
          </Card>
        </div>
      )}

      <h3 className="text-lg font-semibold text-foreground mb-4">Artikuj Burimor</h3>

      {sourcesLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </Card>
          ))}
        </div>
      ) : sources && sources.length > 0 ? (
        <div className="space-y-3">
          {sources.map((source) => (
            <Card key={source.id} className="p-4" data-testid={`card-source-${source.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-foreground line-clamp-1">{source.rawTitle}</h4>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {statusBadge(source.status)}
                    <span className="text-sm text-muted-foreground">{source.sourcePortal}</span>
                    {source.fetchedAt && (
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(source.fetchedAt), "d MMM yyyy, HH:mm", { locale: sq })}
                      </span>
                    )}
                  </div>
                  {source.errorMessage && (
                    <p className="text-sm text-destructive mt-1 line-clamp-1">{source.errorMessage}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <a href={source.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="icon" data-testid={`button-open-source-${source.id}`}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                  {source.status === "error" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => retryMutation.mutate(source.id)}
                      data-testid={`button-retry-source-${source.id}`}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  )}
                  {(source.status === "fetched" || source.status === "error") && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => skipMutation.mutate(source.id)}
                      data-testid={`button-skip-source-${source.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <Rss className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nuk ka artikuj burimor ende</p>
          <Button
            className="mt-4 gap-2"
            onClick={() => runPipelineMutation.mutate()}
            disabled={runPipelineMutation.isPending}
            data-testid="button-first-fetch"
          >
            <RefreshCw className="h-4 w-4" />
            Merr artikuj tani
          </Button>
        </Card>
      )}
    </section>
  );
}
