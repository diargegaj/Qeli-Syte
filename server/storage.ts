import {
  type User,
  type InsertUser,
  type Category,
  type InsertCategory,
  type Article,
  type InsertArticle,
  type ArticleWithCategory,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  getArticles(): Promise<ArticleWithCategory[]>;
  getArticle(id: string): Promise<ArticleWithCategory | undefined>;
  getArticleBySlug(slug: string): Promise<ArticleWithCategory | undefined>;
  getArticlesByCategory(categoryId: string): Promise<ArticleWithCategory[]>;
  getArticlesByCategorySlug(slug: string): Promise<ArticleWithCategory[]>;
  searchArticles(query: string): Promise<ArticleWithCategory[]>;
  createArticle(article: InsertArticle): Promise<ArticleWithCategory>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<ArticleWithCategory | undefined>;
  deleteArticle(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private categories: Map<string, Category>;
  private articles: Map<string, Article>;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.articles = new Map();
    this.seedData();
  }

  private seedData() {
    const categories: Category[] = [
      { id: "cat-1", name: "Politikë", slug: "politike", description: "Lajme dhe analiza nga bota e politikës shqiptare dhe ndërkombëtare" },
      { id: "cat-2", name: "Ekonomi", slug: "ekonomi", description: "Zhvillimet ekonomike, tregjet dhe biznesi" },
      { id: "cat-3", name: "Shoqëri", slug: "shoqeri", description: "Lajme sociale, arsim, shëndetësi dhe jetë e përditshme" },
      { id: "cat-4", name: "Kulturë", slug: "kulture", description: "Art, muzikë, letërsi dhe ngjarje kulturore" },
      { id: "cat-5", name: "Botë", slug: "bote", description: "Lajme ndërkombëtare dhe ngjarje botërore" },
      { id: "cat-6", name: "Analizë", slug: "analize", description: "Analiza të thelluara dhe opinione" },
    ];

    categories.forEach((cat) => this.categories.set(cat.id, cat));

    const articles: Article[] = [
      {
        id: "art-1",
        title: "Qeveria miraton buxhetin e ri për vitin 2025",
        slug: "qeveria-miraton-buxhetin-e-ri-per-vitin-2025",
        excerpt: "Këshilli i Ministrave miratoi sot projektbuxhetin për vitin e ardhshëm me fokus të veçantë në investimet publike dhe mbështetjen sociale.",
        content: "Këshilli i Ministrave miratoi sot projektbuxhetin për vitin e ardhshëm me fokus të veçantë në investimet publike dhe mbështetjen sociale.\n\nSipas ministrit të Financave, buxheti parashikon rritje të konsiderueshme të investimeve në infrastrukturë dhe arsim. Fondet e dedikuara për projekte kapitale do të rriten me 15% krahasuar me vitin aktual.\n\nNdër prioritetet kryesore të buxhetit janë: përmirësimi i rrjetit rrugor, modernizimi i sistemit arsimor, dhe rritja e pagave për sektorin publik.\n\nOpozita ka kritikuar disa aspekte të projektbuxhetit, duke kërkuar më shumë transparencë në shpërndarjen e fondeve.",
        imageUrl: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&h=800&fit=crop",
        categoryId: "cat-1",
        author: "Redaksia",
        featured: true,
        publishedAt: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        id: "art-2",
        title: "Investimet e huaja arrijnë rekord historik",
        slug: "investimet-e-huaja-arrijne-rekord-historik",
        excerpt: "Sipas të dhënave zyrtare, investimet e huaja direkte në Shqipëri kanë arritur nivelin më të lartë të regjistruar ndonjëherë.",
        content: "Sipas të dhënave zyrtare, investimet e huaja direkte në Shqipëri kanë arritur nivelin më të lartë të regjistruar ndonjëherë.\n\nBanka e Shqipërisë raporton se fluksi i investimeve të huaja direkte ka tejkaluar parashikimet, duke reflektuar besimin në rritje të investitorëve ndërkombëtarë në ekonominë shqiptare.\n\nSektorët që kanë tërhequr më shumë investime janë energjia, turizmi dhe teknologjia e informacionit. Ekspertët vlerësojnë se ky trend pozitiv pritet të vazhdojë edhe në vitet e ardhshme.",
        imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=800&fit=crop",
        categoryId: "cat-2",
        author: "Andi Hoxha",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        id: "art-3",
        title: "Parlamenti debaton reformën zgjedhore",
        slug: "parlamenti-debaton-reformen-zgjedhore",
        excerpt: "Deputetët e mazhorancës dhe opozitës u përballën sot në seancë plenare për ndryshimet e propozuara në Kodin Zgjedhor.",
        content: "Deputetët e mazhorancës dhe opozitës u përballën sot në seancë plenare për ndryshimet e propozuara në Kodin Zgjedhor.\n\nDebati u fokusua kryesisht në çështjet e financimit të partive politike dhe rregullat për mediat gjatë fushatave elektorale. Mazhoranca mbrojti ndryshimet si të domosdoshme për përmirësimin e procesit demokratik.\n\nOpozita kundërshtoi disa pika, duke argumentuar se ato mund të kufizojnë konkurrencën politike. Votimi përfundimtar pritet të mbahet javën e ardhshme.",
        imageUrl: "https://images.unsplash.com/photo-1575320181282-9afab399332c?w=1200&h=800&fit=crop",
        categoryId: "cat-1",
        author: "Elira Kurti",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      },
      {
        id: "art-4",
        title: "Festivali Ndërkombëtar i Filmit hap dyert në Tiranë",
        slug: "festivali-nderkombetar-i-filmit-hap-dyert-ne-tirane",
        excerpt: "Edicioni i 12-të i festivalit sjell në kryeqytet filma nga mbi 30 vende të botës, duke ofruar një panoramë të pasur kinematografike.",
        content: "Edicioni i 12-të i festivalit sjell në kryeqytet filma nga mbi 30 vende të botës, duke ofruar një panoramë të pasur kinematografike.\n\nFestivali do të zgjasë një javë dhe do të përfshijë shfaqje premierash, takime me regjisorë dhe aktorë, si dhe workshop-e për të rinjtë e interesuar në fushën e kinematografisë.\n\nNdër filmat më të pritur janë prodhime nga Italia, Franca dhe Gjermania, si dhe filma të rinj shqiptarë që konkurrojnë për çmimin kryesor.",
        imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&h=800&fit=crop",
        categoryId: "cat-4",
        author: "Blerta Thaçi",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
      },
      {
        id: "art-5",
        title: "Universiteti i Tiranës nënshkruan marrëveshje me institucione evropiane",
        slug: "universiteti-i-tiranes-nenshkruan-marreveshje-me-institucione-evropiane",
        excerpt: "Marrëveshja parashikon shkëmbime studentësh dhe bashkëpunim në projekte kërkimore me universitete nga Gjermania dhe Italia.",
        content: "Marrëveshja parashikon shkëmbime studentësh dhe bashkëpunim në projekte kërkimore me universitete nga Gjermania dhe Italia.\n\nRektori i Universitetit të Tiranës theksoi rëndësinë e këtyre partneriteteve për ngritjen e kapaciteteve akademike dhe kërkimore. Studentët shqiptarë do të kenë mundësi të studiojnë për një semestër në universitetet partnere.\n\nProgrami i bashkëpunimit përfshin gjithashtu projekte të përbashkëta kërkimore në fushat e shkencave sociale dhe teknologjisë.",
        imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=800&fit=crop",
        categoryId: "cat-3",
        author: "Genti Dervishi",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
      },
      {
        id: "art-6",
        title: "Samiti i Ballkanit Perëndimor: Liderët diskutojnë integrimin evropian",
        slug: "samiti-i-ballkanit-perendimor-lideret-diskutojne-integrimin-evropian",
        excerpt: "Liderët e gjashtë vendeve të Ballkanit Perëndimor u takuan për të diskutuar hapat e ardhshëm drejt anëtarësimit në BE.",
        content: "Liderët e gjashtë vendeve të Ballkanit Perëndimor u takuan për të diskutuar hapat e ardhshëm drejt anëtarësimit në BE.\n\nSamiti u fokusua në bashkëpunimin rajonal, tregtinë e lirë dhe reformat e nevojshme për përshpejtimin e procesit të integrimit. Kryeministrat ranë dakord për thellimin e bashkëpunimit në fushën e energjisë dhe transportit.\n\nPërfaqësuesit e BE-së përshëndetën progresin e bërë dhe inkurajuan vazhdimin e reformave, veçanërisht në fushën e sundimit të ligjit.",
        imageUrl: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&h=800&fit=crop",
        categoryId: "cat-5",
        author: "Redaksia",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      },
      {
        id: "art-7",
        title: "Ekspertët analizojnë trendet e reja në tregun e punës",
        slug: "ekspertet-analizojne-trendet-e-reja-ne-tregun-e-punes",
        excerpt: "Studimi i fundit tregon ndryshime të rëndësishme në kërkesat e punëdhënësve dhe aftësitë që kërkohen në tregun modern të punës.",
        content: "Studimi i fundit tregon ndryshime të rëndësishme në kërkesat e punëdhënësve dhe aftësitë që kërkohen në tregun modern të punës.\n\nSipas analistëve, aftësitë dixhitale dhe njohja e gjuhëve të huaja mbeten ndër më të kërkuarat. Sektorët e teknologjisë dhe shërbimeve financiare vazhdojnë të tërheqin numrin më të madh të punëkërkuesve.\n\nEkspertët rekomandojnë investime të vazhdueshme në arsimim dhe rikualifikim profesional për të përballuar sfidat e tregut të punës.",
        imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=800&fit=crop",
        categoryId: "cat-6",
        author: "Mirela Shehu",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 36),
      },
      {
        id: "art-8",
        title: "Turizmi shqiptar shënon rritje të jashtëzakonshme",
        slug: "turizmi-shqiptar-shenon-rritje-te-jashtezakonshme",
        excerpt: "Numri i turistëve të huaj ka tejkaluar çdo rekord të mëparshëm, duke konfirmuar Shqipërinë si destinacion në rritje.",
        content: "Numri i turistëve të huaj ka tejkaluar çdo rekord të mëparshëm, duke konfirmuar Shqipërinë si destinacion në rritje.\n\nMinistria e Turizmit raporton se vizitorët kryesorë vijnë nga Polonia, Çekia dhe vendet e Evropës Perëndimore. Riviera shqiptare dhe qytetet historike si Berati dhe Gjirokastra mbeten atraksionet më të vizituara.\n\nOperatorët turistikë parashikojnë se sezoni do të zgjasë më shumë se zakonisht, duke sjellë përfitime të konsiderueshme për ekonominë lokale.",
        imageUrl: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1200&h=800&fit=crop",
        categoryId: "cat-2",
        author: "Ardian Mema",
        featured: false,
        publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
    ];

    articles.forEach((art) => this.articles.set(art.id, art));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find((cat) => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    const updated = { ...category, ...updates };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  private async enrichArticle(article: Article): Promise<ArticleWithCategory> {
    const category = await this.getCategory(article.categoryId);
    return {
      ...article,
      category: category || { id: "", name: "Pa kategori", slug: "pa-kategori", description: null },
    };
  }

  async getArticles(): Promise<ArticleWithCategory[]> {
    const articles = Array.from(this.articles.values()).sort(
      (a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()
    );
    return Promise.all(articles.map((a) => this.enrichArticle(a)));
  }

  async getArticle(id: string): Promise<ArticleWithCategory | undefined> {
    const article = this.articles.get(id);
    if (!article) return undefined;
    return this.enrichArticle(article);
  }

  async getArticleBySlug(slug: string): Promise<ArticleWithCategory | undefined> {
    const article = Array.from(this.articles.values()).find((a) => a.slug === slug);
    if (!article) return undefined;
    return this.enrichArticle(article);
  }

  async getArticlesByCategory(categoryId: string): Promise<ArticleWithCategory[]> {
    const articles = Array.from(this.articles.values())
      .filter((a) => a.categoryId === categoryId)
      .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
    return Promise.all(articles.map((a) => this.enrichArticle(a)));
  }

  async getArticlesByCategorySlug(slug: string): Promise<ArticleWithCategory[]> {
    const category = await this.getCategoryBySlug(slug);
    if (!category) return [];
    return this.getArticlesByCategory(category.id);
  }

  async searchArticles(query: string): Promise<ArticleWithCategory[]> {
    const lowerQuery = query.toLowerCase();
    const articles = Array.from(this.articles.values())
      .filter(
        (a) =>
          a.title.toLowerCase().includes(lowerQuery) ||
          a.excerpt.toLowerCase().includes(lowerQuery) ||
          a.content.toLowerCase().includes(lowerQuery)
      )
      .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
    return Promise.all(articles.map((a) => this.enrichArticle(a)));
  }

  async createArticle(insertArticle: InsertArticle): Promise<ArticleWithCategory> {
    const id = randomUUID();
    const article: Article = {
      ...insertArticle,
      id,
      publishedAt: new Date(),
    };
    this.articles.set(id, article);
    return this.enrichArticle(article);
  }

  async updateArticle(id: string, updates: Partial<InsertArticle>): Promise<ArticleWithCategory | undefined> {
    const article = this.articles.get(id);
    if (!article) return undefined;
    const updated = { ...article, ...updates };
    this.articles.set(id, updated);
    return this.enrichArticle(updated);
  }

  async deleteArticle(id: string): Promise<boolean> {
    return this.articles.delete(id);
  }
}

export const storage = new MemStorage();
