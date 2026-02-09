import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Search, Menu, X, TrendingUp, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { sq } from "date-fns/locale/sq";
import type { Category } from "@shared/schema";
import type { ArticleWithCategory } from "@shared/schema";

interface HeaderProps {
  categories: Category[];
  onSearchClick: () => void;
}

export function Header({ categories, onSearchClick }: HeaderProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const todayDate = useMemo(
    () => format(new Date(), "EEEE, d MMMM yyyy", { locale: sq }),
    [],
  );

  const { data: articles } = useQuery<ArticleWithCategory[]>({
    queryKey: ["/api/articles?limit=5"],
  });

  const trendingArticle = useMemo(() => {
    if (!articles || articles.length === 0) return null;
    const sorted = [...articles].sort(
      (a, b) =>
        new Date(b.publishedAt ?? 0).getTime() -
        new Date(a.publishedAt ?? 0).getTime(),
    );
    return sorted[0];
  }, [articles]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50">
      <div className="h-1 bg-primary w-full" data-testid="accent-line" />

      <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="flex flex-col gap-0.5">
              <Link href="/" className="flex items-center">
                <span
                  className="text-3xl sm:text-4xl font-bold font-serif text-primary tracking-tight"
                  data-testid="text-logo"
                >
                  Qeli Syte
                </span>
              </Link>
              <span
                className="text-xs text-muted-foreground capitalize hidden sm:block"
                data-testid="text-date"
              >
                {todayDate}
              </span>
            </div>

            <nav
              className="hidden lg:flex items-center gap-1 flex-wrap"
              data-testid="nav-main"
            >
              {categories.map((category) => (
                <Link key={category.id} href={`/kategori/${category.slug}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={
                      location === `/kategori/${category.slug}`
                        ? "bg-accent"
                        : ""
                    }
                    data-testid={`link-category-${category.slug}`}
                  >
                    {category.name}
                  </Button>
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onSearchClick}
                data-testid="button-search"
                aria-label="Kërko"
              >
                <Search className="h-5 w-5" />
              </Button>
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
                aria-label="Meny"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden animate-slide-down border-t border-border">
            <nav
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4"
              data-testid="nav-mobile"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground capitalize px-3 pb-2 sm:hidden">
                  {todayDate}
                </span>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/kategori/${category.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className={`w-full justify-start ${
                        location === `/kategori/${category.slug}`
                          ? "bg-accent"
                          : ""
                      }`}
                      data-testid={`link-mobile-category-${category.slug}`}
                    >
                      {category.name}
                    </Button>
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        )}
      </div>

      {trendingArticle && (
        <div
          className="bg-accent/10 border-b border-accent/20"
          data-testid="trending-bar"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href={`/artikull/${trendingArticle.slug}`}
              className="flex items-center gap-2 py-1.5 group"
              data-testid="link-trending-article"
            >
              <span className="flex items-center gap-1.5 shrink-0 text-xs font-semibold uppercase tracking-wider text-accent-foreground bg-accent px-2 py-0.5 rounded-md">
                <TrendingUp className="h-3 w-3" />
                Trending
              </span>
              <span className="text-sm text-muted-foreground truncate">
                {trendingArticle.title}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 ml-auto" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
