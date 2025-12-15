import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Category } from "@shared/schema";

interface HeaderProps {
  categories: Category[];
  onSearchClick: () => void;
}

export function Header({ categories, onSearchClick }: HeaderProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary" data-testid="text-logo">
              Qeli Syte
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" data-testid="nav-main">
            {categories.map((category) => (
              <Link key={category.id} href={`/kategori/${category.slug}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={location === `/kategori/${category.slug}` ? "bg-accent" : ""}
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
            <Link href="/admin" className="hidden sm:block">
              <Button variant="outline" size="sm" data-testid="link-admin">
                Admin
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
              aria-label="Meny"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border" data-testid="nav-mobile">
            <div className="flex flex-col gap-1">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/kategori/${category.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant="ghost"
                    className={`w-full justify-start ${location === `/kategori/${category.slug}` ? "bg-accent" : ""}`}
                    data-testid={`link-mobile-category-${category.slug}`}
                  >
                    {category.name}
                  </Button>
                </Link>
              ))}
              <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start" data-testid="link-mobile-admin">
                  Admin
                </Button>
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
