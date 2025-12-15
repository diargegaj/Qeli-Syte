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
    ? `/api/articles/search?q=${encodeURIComponent(searchQuery)}${activeCategory ? `&category=${activeCategory}` : ''}`
    : '/api/articles';
  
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
    window.history.replaceState({}, "", `/kerko?q=${encodeURIComponent(searchQuery)}`);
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
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Kërko Artikuj</h1>

          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Shkruani fjalën kyçe..."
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
                Të gjitha
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={activeCategory === category.id ? "default" : "outline"}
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
          <p className="text-muted-foreground mb-6" data-testid="text-search-results">
            {isLoading
              ? "Duke kërkuar..."
              : `${filteredArticles?.length || 0} rezultate për "${searchQuery}"`}
          </p>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredArticles && filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-search-results">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : searchQuery ? (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground" data-testid="text-no-results">
              Nuk u gjetën rezultate për "{searchQuery}"
            </p>
            <p className="text-muted-foreground mt-2">
              Provoni të kërkoni me fjalë të tjera
            </p>
          </div>
        ) : (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">
              Shkruani një fjalë kyçe për të kërkuar artikuj
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
