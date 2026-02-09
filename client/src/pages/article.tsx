import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, User, Eye, Tag, Share2, ChevronRight } from "lucide-react";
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
  const [readingProgress, setReadingProgress] = useState(0);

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
    queryKey: ["/api/articles", article?.id, "related"],
    queryFn: async () => {
      const res = await fetch(`/api/articles/${article?.id}/related?limit=3`);
      if (!res.ok) throw new Error("Failed to fetch related articles");
      return res.json();
    },
    enabled: !!article?.id,
  });

  const related = relatedArticles || [];

  useEffect(() => {
    if (article?.id) {
      apiRequest("POST", `/api/articles/${article.id}/view`).catch(() => {});
    }
  }, [article?.id]);

  useEffect(() => {
    const handleScroll = () => {
      const articleEl = document.getElementById("article-body");
      if (!articleEl) return;
      const rect = articleEl.getBoundingClientRect();
      const totalHeight = rect.height;
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(100, (scrolled / totalHeight) * 100);
      setReadingProgress(progress);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="aspect-[2/1] w-full rounded-md mb-8" />
          <Skeleton className="h-4 w-48 mb-4" />
          <Skeleton className="h-6 w-24 mb-4" />
          <Skeleton className="h-12 w-full mb-2" />
          <Skeleton className="h-12 w-3/4 mb-6" />
          <Skeleton className="h-5 w-2/3 mb-8" />
          <Skeleton className="h-12 w-full rounded-md mb-8" />
          <div className="max-w-3xl mx-auto space-y-4">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
          </div>
        </div>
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

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          url: window.location.href,
        });
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <Layout>
      <div
        className="fixed top-0 left-0 h-[3px] bg-accent z-[9999] transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
        data-testid="reading-progress"
      />

      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="article-detail">
        {article.imageUrl && (
          <figure className="mb-8">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full aspect-[2/1] object-cover rounded-md"
              data-testid="img-article-featured"
            />
          </figure>
        )}

        <div className="max-w-3xl mx-auto">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
            <Link href="/" className="hover:text-foreground transition-colors" data-testid="link-breadcrumb-home">
              Kryefaqja
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/kategori/${article.category.slug}`}
              className="hover:text-foreground transition-colors"
              data-testid="link-breadcrumb-category"
            >
              {article.category.name}
            </Link>
          </nav>

          <Badge variant="secondary" className="mb-4" data-testid="badge-category">
            {article.category.name}
          </Badge>

          <h1
            className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-4"
            data-testid="text-article-title"
          >
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="text-lg text-muted-foreground italic mb-6" data-testid="text-article-excerpt">
              {article.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 bg-muted/50 rounded-md px-4 py-3 mb-6">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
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
            <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <time dateTime={article.publishedAt?.toString()} data-testid="text-article-date">
                {publishedDate}
              </time>
            </div>
            {article.viewCount != null && article.viewCount > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Eye className="h-4 w-4" />
                  <span data-testid="text-article-views">{article.viewCount} shikime</span>
                </div>
              </>
            )}
            <div className="ml-auto">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
                data-testid="button-share"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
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

          <div
            id="article-body"
            className="prose-article max-w-none"
            data-testid="text-article-content"
          >
            {article.content.split("\n\n").map((paragraph, index) => (
              <p key={index}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Artikuj të Ngjashëm</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((relArticle) => (
              <ArticleCard key={relArticle.id} article={relArticle} />
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}
