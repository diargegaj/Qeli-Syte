import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Calendar, User, Eye, Tag } from "lucide-react";
import { format } from "date-fns";
import { sq } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "@/components/article-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

export default function Article() {
  const [, params] = useRoute("/artikull/:slug");
  const slug = params?.slug;

  const { data: article, isLoading } = useQuery<ArticleWithCategory>({
    queryKey: ["/api/articles", slug],
    queryFn: async () => {
      const res = await fetch(`/api/articles/${slug}`);
      if (!res.ok) throw new Error("Article not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: relatedArticles } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles/category", article?.categoryId],
    queryFn: async () => {
      const res = await fetch(`/api/articles/category/${article?.categoryId}`);
      if (!res.ok) throw new Error("Failed to fetch related articles");
      return res.json();
    },
    enabled: !!article?.categoryId,
  });

  const related = relatedArticles?.filter((a) => a.id !== article?.id).slice(0, 3) || [];

  useEffect(() => {
    if (article?.id) {
      apiRequest("POST", `/api/articles/${article.id}/view`).catch(() => {});
    }
  }, [article?.id]);

  if (isLoading) {
    return (
      <Layout>
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-12 w-full mb-2" />
          <Skeleton className="h-12 w-3/4 mb-6" />
          <div className="flex items-center gap-4 mb-8">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-40" />
          </div>
          <Skeleton className="aspect-[16/9] w-full mb-8 rounded-md" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        </article>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Artikulli nuk u gjet</h1>
          <p className="text-muted-foreground mb-6">
            Artikulli që kërkuat nuk ekziston ose është fshirë.
          </p>
          <Link href="/">
            <Button data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kthehu në faqen kryesore
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const publishedDate = article.publishedAt
    ? format(new Date(article.publishedAt), "d MMMM yyyy, HH:mm", { locale: sq })
    : "";

  return (
    <Layout>
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="article-detail">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors" data-testid="link-breadcrumb-home">
            Kryefaqja
          </Link>
          <span>/</span>
          <Link
            href={`/kategori/${article.category.slug}`}
            className="hover:text-foreground transition-colors"
            data-testid="link-breadcrumb-category"
          >
            {article.category.name}
          </Link>
        </nav>

        <Badge variant="secondary" className="mb-4">
          {article.category.name}
        </Badge>

        <h1
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6"
          data-testid="text-article-title"
        >
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {article.authorProfile ? (
              <Link
                href={`/autor/${article.authorProfile.slug}`}
                className="hover:text-foreground transition-colors"
                data-testid="link-article-author"
              >
                {article.author}
              </Link>
            ) : (
              <span data-testid="text-article-author">{article.author}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <time dateTime={article.publishedAt?.toString()} data-testid="text-article-date">
              {publishedDate}
            </time>
          </div>
          {article.viewCount !== undefined && article.viewCount > 0 && (
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span data-testid="text-article-views">{article.viewCount} shikime</span>
            </div>
          )}
        </div>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <Tag className="h-4 w-4 text-muted-foreground" />
            {article.tags.map((tag) => (
              <Link key={tag.id} href={`/etiketë/${tag.slug}`}>
                <Badge
                  variant="outline"
                  className="cursor-pointer"
                  data-testid={`link-tag-${tag.slug}`}
                >
                  {tag.name}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        {article.imageUrl && (
          <figure className="mb-8">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full rounded-md object-cover max-h-[70vh]"
              data-testid="img-article-featured"
            />
          </figure>
        )}

        <div
          className="prose prose-lg dark:prose-invert max-w-none text-foreground leading-relaxed"
          data-testid="text-article-content"
        >
          {article.content.split("\n\n").map((paragraph, index) => (
            <p key={index} className="mb-6">
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Artikuj të Ngjashëm</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
