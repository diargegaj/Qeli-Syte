import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { FolderOpen } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { SkeletonCard } from "@/components/skeleton-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Category } from "@shared/schema";

export default function CategoryPage() {
  const [, params] = useRoute("/kategori/:slug");
  const slug = params?.slug;

  const { data: category } = useQuery<Category>({
    queryKey: ["/api/categories/slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/categories/slug/${slug}`);
      if (!res.ok) throw new Error("Category not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: articles, isLoading } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles/category-slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/articles/category-slug/${slug}`);
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
    enabled: !!slug,
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-[3px] h-8 bg-primary rounded-full" />
            <h1
              className="text-3xl md:text-4xl font-bold font-serif text-foreground"
              data-testid="text-category-title"
            >
              {category?.name || "Kategori"}
            </h1>
          </div>
          {category?.description && (
            <p
              className="text-lg text-muted-foreground mt-3 ml-[15px]"
              data-testid="text-category-description"
            >
              {category.description}
            </p>
          )}
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : articles && articles.length > 0 ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="grid-category-articles"
          >
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <FolderOpen className="h-16 w-16 text-muted-foreground/40 mx-auto mb-4" />
            <p
              className="text-lg text-muted-foreground font-serif"
              data-testid="text-no-articles"
            >
              Nuk ka artikuj n&euml; k&euml;t&euml; kategori.
            </p>
            <p className="text-sm text-muted-foreground/70 mt-2">
              Artikujt e rinj do t&euml; shfaqen k&euml;tu s&euml; shpejti.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
