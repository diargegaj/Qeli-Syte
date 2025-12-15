import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/article-card";
import { SkeletonCard } from "@/components/skeleton-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Category } from "@shared/schema";

export default function Home() {
  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const featuredArticle = articles?.find((a) => a.featured);
  const latestArticles = articles?.filter((a) => !a.featured).slice(0, 6) || [];
  const secondaryFeatured = articles?.filter((a) => !a.featured).slice(0, 2) || [];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {articlesLoading ? (
          <div className="space-y-8">
            <SkeletonCard variant="featured" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SkeletonCard />
              <SkeletonCard />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
        ) : (
          <>
            {featuredArticle && (
              <section className="mb-8 md:mb-12" data-testid="section-hero">
                <ArticleCard article={featuredArticle} variant="featured" />
              </section>
            )}

            {secondaryFeatured.length > 0 && (
              <section className="mb-8 md:mb-12" data-testid="section-secondary-featured">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {secondaryFeatured.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </section>
            )}

            <section className="mb-8 md:mb-12" data-testid="section-latest">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Lajmet e Fundit
                </h2>
                <Link href="/kerko">
                  <Button variant="ghost" size="sm" className="gap-2" data-testid="link-all-articles">
                    Të gjitha <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            {categories && categories.length > 0 && (
              <section data-testid="section-categories">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
                  Sipas Kategorisë
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categories.map((category) => (
                    <Link key={category.id} href={`/kategori/${category.slug}`}>
                      <div
                        className="group p-6 bg-card rounded-md border border-card-border hover-elevate cursor-pointer"
                        data-testid={`card-category-${category.slug}`}
                      >
                        <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
