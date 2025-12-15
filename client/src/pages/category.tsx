import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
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
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground" data-testid="text-category-title">
            {category?.name || "Kategori"}
          </h1>
          {category?.description && (
            <p className="text-lg text-muted-foreground mt-2" data-testid="text-category-description">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-category-articles">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg" data-testid="text-no-articles">
              Nuk ka artikuj në këtë kategori.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
