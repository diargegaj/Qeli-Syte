import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { sq } from "date-fns/locale";
import { ArrowRight } from "lucide-react";
import type { ArticleWithCategory } from "@shared/schema";

interface ArticleCardProps {
  article: ArticleWithCategory;
  variant?: "default" | "featured" | "compact";
}

export function ArticleCard({ article, variant = "default" }: ArticleCardProps) {
  const timeAgo = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: sq })
    : "";

  if (variant === "featured") {
    return (
      <Link href={`/artikull/${article.slug}`}>
        <Card
          className="group relative overflow-hidden cursor-pointer border-0"
          data-testid={`card-article-featured-${article.id}`}
        >
          <div className="aspect-[21/9] relative">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <span className="text-muted-foreground">Pa foto</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
              <Badge className="mb-3 bg-primary text-primary-foreground border-0">
                {article.category.name}
              </Badge>
              <h2 className="font-serif text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-3 line-clamp-3">
                {article.title}
              </h2>
              {article.excerpt && (
                <p className="text-white/80 text-base md:text-lg line-clamp-2 mb-4 hidden sm:block max-w-3xl">
                  {article.excerpt}
                </p>
              )}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-white/70 text-sm">
                  <span>{article.author}</span>
                  <span className="w-1 h-1 rounded-full bg-white/50" />
                  <span>{timeAgo}</span>
                </div>
                <span className="flex items-center gap-1.5 text-white/70 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Lexo Me Shume
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={`/artikull/${article.slug}`}>
        <div
          className="group flex gap-4 py-4 hover-elevate cursor-pointer rounded-md"
          data-testid={`card-article-compact-${article.id}`}
        >
          {article.imageUrl && (
            <div className="w-28 h-20 flex-shrink-0 rounded-md overflow-hidden">
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <Badge variant="outline" className="mb-1.5 text-xs">
              {article.category.name}
            </Badge>
            <h3 className="font-serif font-semibold text-sm text-foreground line-clamp-2 leading-snug">
              {article.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-1.5">{timeAgo}</p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/artikull/${article.slug}`}>
      <Card
        className="group overflow-hidden cursor-pointer hover-elevate"
        data-testid={`card-article-${article.id}`}
      >
        <div className="aspect-[16/10] relative overflow-hidden">
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">Pa foto</span>
            </div>
          )}
          <Badge
            className="absolute top-3 left-3 bg-primary/90 text-primary-foreground backdrop-blur-sm border-0"
          >
            {article.category.name}
          </Badge>
        </div>
        <div className="p-4 space-y-3">
          <h3 className="font-serif font-semibold text-lg text-foreground line-clamp-2 leading-snug">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="text-muted-foreground text-sm line-clamp-2 hidden sm:block">
              {article.excerpt}
            </p>
          )}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {article.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="text-xs text-muted-foreground"
                  data-testid={`badge-tag-${tag.slug}`}
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{article.author}</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground/40" />
            <span>{timeAgo}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
