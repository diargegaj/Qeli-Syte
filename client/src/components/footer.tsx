import { Link } from "wouter";
import type { Category } from "@shared/schema";

interface FooterProps {
  categories: Category[];
}

export function Footer({ categories }: FooterProps) {
  return (
    <footer className="bg-foreground text-background mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link
              href="/"
              className="text-2xl font-bold font-serif text-background"
              data-testid="text-footer-logo"
            >
              Qeli Syte
            </Link>
            <p className="mt-4 text-background/70 text-sm leading-relaxed">
              Portali juaj i besueshëm për lajme dhe politikë në Shqipëri.
              Ndiqni zhvillimet më të fundit nga politika, ekonomia dhe shoqëria.
            </p>
          </div>

          <div>
            <h3 className="font-serif font-semibold text-background mb-4">
              Kategorit&euml;
            </h3>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/kategori/${category.slug}`}
                    className="text-background/60 text-sm transition-colors"
                    data-testid={`link-footer-category-${category.slug}`}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif font-semibold text-background mb-4">
              Rreth Nesh
            </h3>
            <ul className="space-y-2 text-sm text-background/60">
              <li>Redaksia</li>
              <li>Kontakt</li>
              <li>Politika e Privat&euml;sis&euml;</li>
              <li>Kushtet e P&euml;rdorimit</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 mt-8 pt-8 text-center text-sm text-background/50">
          <p data-testid="text-copyright">
            &copy; {new Date().getFullYear()} Qeli Syte. T&euml; gjitha t&euml;
            drejtat e rezervuara.
          </p>
        </div>
      </div>
      <div className="h-1 bg-primary" />
    </footer>
  );
}
