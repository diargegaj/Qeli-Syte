import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, TrendingUp, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/article-card";
import { SkeletonCard } from "@/components/skeleton-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Category } from "@shared/schema";

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-1 h-6 bg-accent rounded-sm" />
      <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground">
        {children}
      </h2>
    </div>
  );
}

export default function Home() {
  const { data: articles, isLoading: articlesLoading } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles?limit=20"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const featuredArticle = articles?.find((a) => a.featured);
  const latestArticles = articles?.filter((a) => a.id !== featuredArticle?.id).slice(0, 6) || [];
  const mostReadArticles = articles?.filter((a) => a.id !== featuredArticle?.id).slice(0, 5) || [];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {articlesLoading ? (
          <div className="space-y-8">
            <SkeletonCard variant="featured" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-4 space-y-6">
                {[...Array(4)].map((_, i) => (
                  <SkeletonCard key={i} variant="compact" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {featuredArticle && (
              <section className="mb-8 md:mb-12" data-testid="section-hero">
                <ArticleCard article={featuredArticle} variant="featured" />
              </section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 md:mb-12">
              <div className="lg:col-span-8">
                <section data-testid="section-latest">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 bg-accent rounded-sm" />
                      <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground">
                        Lajmet e Fundit
                      </h2>
                    </div>
                    <Link href="/kerko">
                      <Button variant="ghost" size="sm" className="gap-2" data-testid="link-all-articles">
                        Te gjitha <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {latestArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-4 space-y-8">
                <section data-testid="section-most-read">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1 h-6 bg-accent rounded-sm" />
                    <h2 className="font-serif text-xl font-bold text-foreground flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-muted-foreground" />
                      Me te lexuarat
                    </h2>
                  </div>
                  <div className="divide-y divide-border">
                    {mostReadArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} variant="compact" />
                    ))}
                  </div>
                </section>

                {categories && categories.length > 0 && (
                  <section data-testid="section-sidebar-categories">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-1 h-6 bg-accent rounded-sm" />
                      <h2 className="font-serif text-xl font-bold text-foreground">
                        Kategorite
                      </h2>
                    </div>
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <Link key={category.id} href={`/kategori/${category.slug}`}>
                          <div
                            className="group flex items-center justify-between gap-3 p-3 bg-card rounded-md border border-card-border hover-elevate cursor-pointer"
                            data-testid={`card-sidebar-category-${category.slug}`}
                          >
                            <span className="font-serif font-medium text-foreground">
                              {category.name}
                            </span>
                            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>

            {categories && categories.length > 0 && (
              <section data-testid="section-categories">
                <SectionHeader>Sipas Kategorise</SectionHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {categories.map((category) => (
                    <Link key={category.id} href={`/kategori/${category.slug}`}>
                      <div
                        className="group flex items-center justify-between gap-3 p-6 bg-card rounded-md border border-card-border hover-elevate cursor-pointer"
                        data-testid={`card-category-${category.slug}`}
                      >
                        <div className="min-w-0">
                          <h3 className="font-serif font-semibold text-lg text-foreground">
                            {category.name}
                          </h3>
                          {category.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {category.description}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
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
