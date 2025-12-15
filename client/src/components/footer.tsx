import { Link } from "wouter";
import type { Category } from "@shared/schema";

interface FooterProps {
  categories: Category[];
}

export function Footer({ categories }: FooterProps) {
  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="text-2xl font-bold text-primary" data-testid="text-footer-logo">
              Qeli Syte
            </Link>
            <p className="mt-4 text-muted-foreground text-sm leading-relaxed">
              Portali juaj i besueshëm për lajme dhe politikë në Shqipëri. 
              Ndiqni zhvillimet më të fundit nga politika, ekonomia dhe shoqëria.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">Kategoritë</h3>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/kategori/${category.slug}`}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                    data-testid={`link-footer-category-${category.slug}`}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">Rreth Nesh</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Redaksia</li>
              <li>Kontakt</li>
              <li>Politika e Privatësisë</li>
              <li>Kushtet e Përdorimit</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p data-testid="text-copyright">© {new Date().getFullYear()} Qeli Syte. Të gjitha të drejtat e rezervuara.</p>
        </div>
      </div>
    </footer>
  );
}
