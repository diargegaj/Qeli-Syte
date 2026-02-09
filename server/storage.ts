import {
  type User,
  type InsertUser,
  type Category,
  type InsertCategory,
  type Article,
  type InsertArticle,
  type ArticleWithCategory,
  type Author,
  type InsertAuthor,
  type Tag,
  type InsertTag,
  type SourceArticle,
  type InsertSourceArticle,
  users,
  categories,
  articles,
  authors,
  tags,
  articleTags,
  sourceArticles,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, or, sql, desc } from "drizzle-orm";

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

  getArticles(limit?: number, offset?: number): Promise<ArticleWithCategory[]>;
  getArticle(id: string): Promise<ArticleWithCategory | undefined>;
  getArticleBySlug(slug: string): Promise<ArticleWithCategory | undefined>;
  getArticlesByCategory(categoryId: string): Promise<ArticleWithCategory[]>;
  getArticlesByCategorySlug(slug: string): Promise<ArticleWithCategory[]>;
  searchArticles(query: string): Promise<ArticleWithCategory[]>;
  createArticle(article: InsertArticle): Promise<ArticleWithCategory>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<ArticleWithCategory | undefined>;
  deleteArticle(id: string): Promise<boolean>;
  incrementViewCount(id: string): Promise<boolean>;

  getAuthors(): Promise<Author[]>;
  getAuthor(id: string): Promise<Author | undefined>;
  getAuthorBySlug(slug: string): Promise<Author | undefined>;
  getArticlesByAuthor(authorSlug: string): Promise<ArticleWithCategory[]>;
  createAuthor(author: InsertAuthor): Promise<Author>;
  updateAuthor(id: string, author: Partial<InsertAuthor>): Promise<Author | undefined>;
  deleteAuthor(id: string): Promise<boolean>;

  getTags(): Promise<Tag[]>;
  getTag(id: string): Promise<Tag | undefined>;
  getTagBySlug(slug: string): Promise<Tag | undefined>;
  createTag(tag: InsertTag): Promise<Tag>;
  deleteTag(id: string): Promise<boolean>;
  getArticlesByTag(tagSlug: string): Promise<ArticleWithCategory[]>;
  setArticleTags(articleId: string, tagIds: string[]): Promise<void>;
  getArticleTags(articleId: string): Promise<Tag[]>;
  getRelatedArticles(articleId: string, limit: number): Promise<ArticleWithCategory[]>;

  getSourceArticles(): Promise<SourceArticle[]>;
  getSourceArticle(id: string): Promise<SourceArticle | undefined>;
  getSourceArticleByUrl(url: string): Promise<SourceArticle | undefined>;
  createSourceArticle(source: InsertSourceArticle): Promise<SourceArticle>;
  updateSourceArticle(id: string, updates: Partial<SourceArticle>): Promise<SourceArticle | undefined>;
  getSourceArticlesByStatus(status: string): Promise<SourceArticle[]>;
}

export class DatabaseStorage implements IStorage {
  private async enrichArticle(article: Article): Promise<ArticleWithCategory> {
    const [category] = await db.select().from(categories).where(eq(categories.id, article.categoryId));
    let authorProfile: Author | null = null;
    if (article.authorId) {
      const [author] = await db.select().from(authors).where(eq(authors.id, article.authorId));
      authorProfile = author || null;
    }
    const articleTagRows = await db.select().from(articleTags).where(eq(articleTags.articleId, article.id));
    const tagList: Tag[] = [];
    for (const row of articleTagRows) {
      const [tag] = await db.select().from(tags).where(eq(tags.id, row.tagId));
      if (tag) tagList.push(tag);
    }
    return {
      ...article,
      category: category || { id: "", name: "Pa kategori", slug: "pa-kategori", description: null },
      authorProfile,
      tags: tagList,
    };
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db.update(categories).set(updates).where(eq(categories.id, id)).returning();
    return category || undefined;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  async getArticles(limit?: number, offset?: number): Promise<ArticleWithCategory[]> {
    let query = db.select().from(articles).orderBy(desc(articles.publishedAt));
    if (limit !== undefined) {
      query = query.limit(limit) as typeof query;
    }
    if (offset !== undefined) {
      query = query.offset(offset) as typeof query;
    }
    const articleList = await query;
    return Promise.all(articleList.map((a) => this.enrichArticle(a)));
  }

  async getArticle(id: string): Promise<ArticleWithCategory | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    if (!article) return undefined;
    return this.enrichArticle(article);
  }

  async getArticleBySlug(slug: string): Promise<ArticleWithCategory | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.slug, slug));
    if (!article) return undefined;
    return this.enrichArticle(article);
  }

  async getArticlesByCategory(categoryId: string): Promise<ArticleWithCategory[]> {
    const articleList = await db.select().from(articles).where(eq(articles.categoryId, categoryId)).orderBy(desc(articles.publishedAt));
    return Promise.all(articleList.map((a) => this.enrichArticle(a)));
  }

  async getArticlesByCategorySlug(slug: string): Promise<ArticleWithCategory[]> {
    const category = await this.getCategoryBySlug(slug);
    if (!category) return [];
    return this.getArticlesByCategory(category.id);
  }

  async searchArticles(query: string): Promise<ArticleWithCategory[]> {
    const lowerQuery = `%${query.toLowerCase()}%`;
    const articleList = await db.select().from(articles).where(
      or(
        like(sql`lower(${articles.title})`, lowerQuery),
        like(sql`lower(${articles.excerpt})`, lowerQuery),
        like(sql`lower(${articles.content})`, lowerQuery)
      )
    ).orderBy(desc(articles.publishedAt));
    return Promise.all(articleList.map((a) => this.enrichArticle(a)));
  }

  async createArticle(insertArticle: InsertArticle): Promise<ArticleWithCategory> {
    const [article] = await db.insert(articles).values(insertArticle).returning();
    return this.enrichArticle(article);
  }

  async updateArticle(id: string, updates: Partial<InsertArticle>): Promise<ArticleWithCategory | undefined> {
    const [article] = await db.update(articles).set(updates).where(eq(articles.id, id)).returning();
    if (!article) return undefined;
    return this.enrichArticle(article);
  }

  async deleteArticle(id: string): Promise<boolean> {
    await db.delete(articleTags).where(eq(articleTags.articleId, id));
    const result = await db.delete(articles).where(eq(articles.id, id)).returning();
    return result.length > 0;
  }

  async incrementViewCount(id: string): Promise<boolean> {
    const result = await db.update(articles).set({ viewCount: sql`${articles.viewCount} + 1` }).where(eq(articles.id, id)).returning();
    return result.length > 0;
  }

  async getAuthors(): Promise<Author[]> {
    return db.select().from(authors);
  }

  async getAuthor(id: string): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.id, id));
    return author || undefined;
  }

  async getAuthorBySlug(slug: string): Promise<Author | undefined> {
    const [author] = await db.select().from(authors).where(eq(authors.slug, slug));
    return author || undefined;
  }

  async getArticlesByAuthor(authorSlug: string): Promise<ArticleWithCategory[]> {
    const [author] = await db.select().from(authors).where(eq(authors.slug, authorSlug));
    if (!author) return [];
    const rows = await db.select().from(articles).where(eq(articles.authorId, author.id)).orderBy(desc(articles.publishedAt));
    return Promise.all(rows.map((article) => this.enrichArticle(article)));
  }

  async createAuthor(insertAuthor: InsertAuthor): Promise<Author> {
    const [author] = await db.insert(authors).values(insertAuthor).returning();
    return author;
  }

  async updateAuthor(id: string, updates: Partial<InsertAuthor>): Promise<Author | undefined> {
    const [author] = await db.update(authors).set(updates).where(eq(authors.id, id)).returning();
    return author || undefined;
  }

  async deleteAuthor(id: string): Promise<boolean> {
    const result = await db.delete(authors).where(eq(authors.id, id)).returning();
    return result.length > 0;
  }

  async getTags(): Promise<Tag[]> {
    return db.select().from(tags);
  }

  async getTag(id: string): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.id, id));
    return tag || undefined;
  }

  async getTagBySlug(slug: string): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.slug, slug));
    return tag || undefined;
  }

  async createTag(insertTag: InsertTag): Promise<Tag> {
    const [tag] = await db.insert(tags).values(insertTag).returning();
    return tag;
  }

  async deleteTag(id: string): Promise<boolean> {
    await db.delete(articleTags).where(eq(articleTags.tagId, id));
    const result = await db.delete(tags).where(eq(tags.id, id)).returning();
    return result.length > 0;
  }

  async getArticlesByTag(tagSlug: string): Promise<ArticleWithCategory[]> {
    const tag = await this.getTagBySlug(tagSlug);
    if (!tag) return [];
    const taggedArticles = await db.select().from(articleTags).where(eq(articleTags.tagId, tag.id));
    const articleList: ArticleWithCategory[] = [];
    for (const row of taggedArticles) {
      const article = await this.getArticle(row.articleId);
      if (article) articleList.push(article);
    }
    return articleList.sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
  }

  async setArticleTags(articleId: string, tagIds: string[]): Promise<void> {
    await db.delete(articleTags).where(eq(articleTags.articleId, articleId));
    if (tagIds.length > 0) {
      await db.insert(articleTags).values(tagIds.map((tagId) => ({ articleId, tagId })));
    }
  }

  async getArticleTags(articleId: string): Promise<Tag[]> {
    const rows = await db.select().from(articleTags).where(eq(articleTags.articleId, articleId));
    const tagList: Tag[] = [];
    for (const row of rows) {
      const [tag] = await db.select().from(tags).where(eq(tags.id, row.tagId));
      if (tag) tagList.push(tag);
    }
    return tagList;
  }

  async getRelatedArticles(articleId: string, limit: number): Promise<ArticleWithCategory[]> {
    const article = await this.getArticle(articleId);
    if (!article) return [];

    const articleTagIds = article.tags?.map((t) => t.id) || [];
    const allArticles = await db.select().from(articles).where(sql`${articles.id} != ${articleId}`);

    const scored: { article: Article; score: number }[] = [];

    for (const a of allArticles) {
      let score = 0;
      if (a.categoryId === article.categoryId) {
        score += 1;
      }
      if (articleTagIds.length > 0) {
        const aTags = await db.select().from(articleTags).where(eq(articleTags.articleId, a.id));
        const matchingTags = aTags.filter((t) => articleTagIds.includes(t.tagId)).length;
        score += matchingTags * 2;
      }
      if (score > 0) {
        scored.push({ article: a, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const topArticles = scored.slice(0, limit);

    return Promise.all(topArticles.map((s) => this.enrichArticle(s.article)));
  }

  async getSourceArticles(): Promise<SourceArticle[]> {
    return db.select().from(sourceArticles).orderBy(desc(sourceArticles.fetchedAt));
  }

  async getSourceArticle(id: string): Promise<SourceArticle | undefined> {
    const [source] = await db.select().from(sourceArticles).where(eq(sourceArticles.id, id));
    return source || undefined;
  }

  async getSourceArticleByUrl(url: string): Promise<SourceArticle | undefined> {
    const [source] = await db.select().from(sourceArticles).where(eq(sourceArticles.sourceUrl, url));
    return source || undefined;
  }

  async createSourceArticle(insertSource: InsertSourceArticle): Promise<SourceArticle> {
    const [source] = await db.insert(sourceArticles).values(insertSource).returning();
    return source;
  }

  async updateSourceArticle(id: string, updates: Partial<SourceArticle>): Promise<SourceArticle | undefined> {
    const [source] = await db.update(sourceArticles).set(updates).where(eq(sourceArticles.id, id)).returning();
    return source || undefined;
  }

  async getSourceArticlesByStatus(status: string): Promise<SourceArticle[]> {
    return db.select().from(sourceArticles).where(eq(sourceArticles.status, status)).orderBy(desc(sourceArticles.fetchedAt));
  }
}

export const storage = new DatabaseStorage();
