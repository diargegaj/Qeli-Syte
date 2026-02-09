import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Tag as TagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleCard } from "@/components/article-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Tag } from "@shared/schema";

export default function TagPage() {
  const [, params] = useRoute("/etiket\u00eb/:slug");
  const slug = params?.slug;

  const { data: tag, isLoading: tagLoading } = useQuery<Tag>({
    queryKey: ["/api/tags/slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/tags/slug/${slug}`);
      if (!res.ok) throw new Error("Tag not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: articles, isLoading: articlesLoading } = useQuery<
    ArticleWithCategory[]
  >({
    queryKey: ["/api/tags", slug, "articles"],
    queryFn: async () => {
      const res = await fetch(`/api/tags/${slug}/articles`);
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
    enabled: !!slug,
  });

  const isLoading = tagLoading || articlesLoading;

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-10 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-md" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!tag) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold font-serif text-foreground mb-4">
            Etiketa nuk u gjet
          </h1>
          <p className="text-muted-foreground mb-6">
            Etiketa q&euml; k&euml;rkuat nuk ekziston.
          </p>
          <Link href="/">
            <Button data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kthehu n&euml; faqen kryesore
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-[3px] h-8 bg-primary rounded-full" />
          <TagIcon className="h-7 w-7 text-primary" />
          <h1
            className="text-3xl md:text-4xl font-bold font-serif text-foreground"
            data-testid="text-tag-name"
          >
            {tag.name}
          </h1>
        </div>

        {articles && articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <TagIcon className="h-14 w-14 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg font-serif">
              Nuk ka artikuj me k&euml;t&euml; etiket&euml;.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
