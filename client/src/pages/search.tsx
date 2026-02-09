import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/article-card";
import { SkeletonCard } from "@/components/skeleton-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Category } from "@shared/schema";

export default function SearchPage() {
  const searchParams = useSearch();
  const queryParam = new URLSearchParams(searchParams).get("q") || "";
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const searchUrl = searchQuery
    ? `/api/articles/search?q=${encodeURIComponent(searchQuery)}${activeCategory ? `&category=${activeCategory}` : ""}`
    : "/api/articles";

  const { data: articles, isLoading } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles/search", searchQuery, activeCategory],
    queryFn: async () => {
      const res = await fetch(searchUrl);
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.history.replaceState(
      {},
      "",
      `/kerko?q=${encodeURIComponent(searchQuery)}`,
    );
  };

  const filteredArticles = articles?.filter((article) => {
    if (activeCategory && article.categoryId !== activeCategory) {
      return false;
    }
    return true;
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-[3px] h-8 bg-primary rounded-full" />
            <h1 className="text-3xl md:text-4xl font-bold font-serif text-foreground">
              K&euml;rko Artikuj
            </h1>
          </div>

          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Shkruani fjal&euml;n ky&ccedil;e..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-lg"
                data-testid="input-search-page"
              />
            </div>
          </form>

          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-2" data-testid="filter-categories">
              <Button
                variant={activeCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(null)}
                data-testid="button-filter-all"
              >
                T&euml; gjitha
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={
                    activeCategory === category.id ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setActiveCategory(category.id)}
                  data-testid={`button-filter-${category.slug}`}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          )}
        </header>

        {searchQuery && (
          <p
            className="text-muted-foreground mb-6"
            data-testid="text-search-results"
          >
            {isLoading
              ? "Duke k\u00ebrkuar..."
              : `${filteredArticles?.length || 0} rezultate p\u00ebr "${searchQuery}"`}
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredArticles && filteredArticles.length > 0 ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="grid-search-results"
          >
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : searchQuery ? (
          <div className="text-center py-20">
            <Search className="h-14 w-14 text-muted-foreground/40 mx-auto mb-4" />
            <p
              className="text-lg text-muted-foreground font-serif"
              data-testid="text-no-results"
            >
              Nuk u gjet&euml;n rezultate p&euml;r &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-muted-foreground/70 mt-2">
              Provoni t&euml; k&euml;rkoni me fjal&euml; t&euml; tjera
            </p>
          </div>
        ) : (
          <div className="text-center py-20">
            <Search className="h-14 w-14 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-lg text-muted-foreground font-serif">
              Shkruani nj&euml; fjal&euml; ky&ccedil;e p&euml;r t&euml;
              k&euml;rkuar artikuj
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
