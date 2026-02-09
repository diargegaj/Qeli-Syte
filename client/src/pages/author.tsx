import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { ArticleCard } from "@/components/article-card";
import { Layout } from "@/components/layout";
import type { ArticleWithCategory, Author } from "@shared/schema";

export default function AuthorPage() {
  const [, params] = useRoute("/autor/:slug");
  const slug = params?.slug;

  const {
    data: author,
    isLoading: authorLoading,
    isError: authorError,
  } = useQuery<Author>({
    queryKey: ["/api/authors/slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/authors/slug/${slug}`);
      if (!res.ok) throw new Error("Author not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: articles, isLoading: articlesLoading } = useQuery<
    ArticleWithCategory[]
  >({
    queryKey: ["/api/authors", author?.slug, "articles"],
    queryFn: async () => {
      const res = await fetch(`/api/authors/${author?.slug}/articles`);
      if (!res.ok) throw new Error("Failed to fetch articles");
      return res.json();
    },
    enabled: !!author?.slug,
  });

  const isLoading = authorLoading || (!!author && articlesLoading);

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4 mb-8">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-md" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!author || authorError) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold font-serif text-foreground mb-4">
            Autori nuk u gjet
          </h1>
          <p className="text-muted-foreground mb-6">
            Autori q&euml; k&euml;rkuat nuk ekziston.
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

  const initials = author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-6 mb-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={author.avatarUrl || undefined}
                alt={author.name}
              />
              <AvatarFallback className="text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h1
                className="text-3xl md:text-4xl font-bold font-serif text-foreground"
                data-testid="text-author-name"
              >
                {author.name}
              </h1>
              {author.bio && (
                <p
                  className="text-muted-foreground mt-2 max-w-2xl"
                  data-testid="text-author-bio"
                >
                  {author.bio}
                </p>
              )}
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-[3px] h-6 bg-primary rounded-full" />
          <h2 className="text-xl font-semibold font-serif text-foreground">
            Artikujt nga {author.name}
          </h2>
        </div>

        {articles && articles.length > 0 ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="grid-author-articles"
          >
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <User className="h-14 w-14 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground font-serif">
              Nuk ka artikuj nga ky autor.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
