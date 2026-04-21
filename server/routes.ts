import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertArticleSchema, insertCategorySchema, insertAuthorSchema, insertTagSchema } from "@shared/schema";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { runFullPipeline, startCronJob, stopCronJob, isCronRunning, processNewArticles, backfillMissingImages } from "./articlePipeline";
import { importBulkArticles } from "./bulkImporter";
import { postArticleToFacebookIfEnabled, postToFacebook, getFacebookStatus, setFacebookEnabled, isFacebookConfigured } from "./facebookPoster";

const ADMIN_CREDENTIALS: Array<{ username: string; password: string }> = [
  {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
  },
  ...(process.env.ADMIN2_USERNAME && process.env.ADMIN2_PASSWORD
    ? [{ username: process.env.ADMIN2_USERNAME, password: process.env.ADMIN2_PASSWORD }]
    : []),
];

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.isAdmin) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Admin authentication routes
  app.post("/api/admin/login", async (req, res) => {
    const { username, password } = req.body;
    if (ADMIN_CREDENTIALS.some(c => c.username === username && c.password === password)) {
      req.session.isAdmin = true;
      return res.json({ success: true });
    }
    return res.status(401).json({ error: "Invalid credentials" });
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/admin/session", (req, res) => {
    res.json({ isAdmin: !!req.session?.isAdmin });
  });
  // Categories
  app.get("/api/categories", async (_req, res) => {
    const categories = await storage.getCategories();
    res.json(categories);
  });

  app.get("/api/categories/slug/:slug", async (req, res) => {
    const category = await storage.getCategoryBySlug(req.params.slug);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(category);
  });

  app.get("/api/categories/:id", async (req, res) => {
    const category = await storage.getCategory(req.params.id);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(category);
  });

  app.post("/api/categories", requireAdmin, async (req, res) => {
    const result = insertCategorySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const category = await storage.createCategory(result.data);
    res.status(201).json(category);
  });

  app.patch("/api/categories/:id", requireAdmin, async (req, res) => {
    const result = insertCategorySchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const category = await storage.updateCategory(req.params.id, result.data);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.json(category);
  });

  app.delete("/api/categories/:id", requireAdmin, async (req, res) => {
    const success = await storage.deleteCategory(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.status(204).send();
  });

  // Articles
  app.get("/api/articles", async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
    const articles = await storage.getArticles(limit, offset);
    res.json(articles);
  });

  app.get("/api/articles/search", async (req, res) => {
    const query = (req.query.q as string) || "";
    const categoryId = req.query.category as string | undefined;
    let articles = await storage.searchArticles(query);
    if (categoryId) {
      articles = articles.filter((a) => a.categoryId === categoryId);
    }
    res.json(articles);
  });

  app.get("/api/articles/category-slug/:slug", async (req, res) => {
    const articles = await storage.getArticlesByCategorySlug(req.params.slug);
    res.json(articles);
  });

  app.get("/api/articles/category/:categoryId", async (req, res) => {
    const articles = await storage.getArticlesByCategory(req.params.categoryId);
    res.json(articles);
  });

  app.get("/api/articles/:id", async (req, res) => {
    // Check if it's a slug or id
    let article = await storage.getArticleBySlug(req.params.id);
    if (!article) {
      article = await storage.getArticle(req.params.id);
    }
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.json(article);
  });

  app.post("/api/articles", requireAdmin, async (req, res) => {
    const result = insertArticleSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const article = await storage.createArticle(result.data);
    const fullArticle = await storage.getArticle(article.id);
    if (fullArticle) {
      postArticleToFacebookIfEnabled(fullArticle);
    }
    res.status(201).json(article);
  });

  app.patch("/api/articles/:id", requireAdmin, async (req, res) => {
    const result = insertArticleSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const article = await storage.updateArticle(req.params.id, result.data);
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.json(article);
  });

  app.delete("/api/articles/:id", requireAdmin, async (req, res) => {
    const success = await storage.deleteArticle(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.status(204).send();
  });

  // Related articles
  app.get("/api/articles/:id/related", async (req, res) => {
    const limit = parseInt(req.query.limit as string) || 3;
    const related = await storage.getRelatedArticles(req.params.id, limit);
    res.json(related);
  });

  // View tracking
  app.post("/api/articles/:id/view", async (req, res) => {
    const success = await storage.incrementViewCount(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.status(204).send();
  });

  // Article tags management
  app.get("/api/articles/:id/tags", async (req, res) => {
    const tags = await storage.getArticleTags(req.params.id);
    res.json(tags);
  });

  app.put("/api/articles/:id/tags", requireAdmin, async (req, res) => {
    const tagIdsSchema = z.object({ tagIds: z.array(z.string()) });
    const result = tagIdsSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    await storage.setArticleTags(req.params.id, result.data.tagIds);
    const tags = await storage.getArticleTags(req.params.id);
    res.json(tags);
  });

  // Authors
  app.get("/api/authors", async (_req, res) => {
    const authors = await storage.getAuthors();
    res.json(authors);
  });

  app.get("/api/authors/slug/:slug", async (req, res) => {
    const author = await storage.getAuthorBySlug(req.params.slug);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.json(author);
  });

  app.get("/api/authors/:id", async (req, res) => {
    const author = await storage.getAuthor(req.params.id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.json(author);
  });

  app.post("/api/authors", requireAdmin, async (req, res) => {
    const result = insertAuthorSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const author = await storage.createAuthor(result.data);
    res.status(201).json(author);
  });

  app.patch("/api/authors/:id", requireAdmin, async (req, res) => {
    const result = insertAuthorSchema.partial().safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const author = await storage.updateAuthor(req.params.id, result.data);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.json(author);
  });

  app.delete("/api/authors/:id", requireAdmin, async (req, res) => {
    const success = await storage.deleteAuthor(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Author not found" });
    }
    res.status(204).send();
  });

  app.get("/api/authors/:slug/articles", async (req, res) => {
    const author = await storage.getAuthorBySlug(req.params.slug);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }
    const articles = await storage.getArticlesByAuthor(req.params.slug);
    res.json(articles);
  });

  // Tags
  app.get("/api/tags", async (_req, res) => {
    const tags = await storage.getTags();
    res.json(tags);
  });

  app.get("/api/tags/slug/:slug", async (req, res) => {
    const tag = await storage.getTagBySlug(req.params.slug);
    if (!tag) {
      return res.status(404).json({ error: "Tag not found" });
    }
    res.json(tag);
  });

  app.get("/api/tags/:id", async (req, res) => {
    const tag = await storage.getTag(req.params.id);
    if (!tag) {
      return res.status(404).json({ error: "Tag not found" });
    }
    res.json(tag);
  });

  app.get("/api/tags/:slug/articles", async (req, res) => {
    const articles = await storage.getArticlesByTag(req.params.slug);
    res.json(articles);
  });

  app.post("/api/tags", requireAdmin, async (req, res) => {
    const result = insertTagSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const tag = await storage.createTag(result.data);
    res.status(201).json(tag);
  });

  app.delete("/api/tags/:id", requireAdmin, async (req, res) => {
    const success = await storage.deleteTag(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Tag not found" });
    }
    res.status(204).send();
  });

  // Object Storage - public file serving
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Object Storage - serve uploaded objects (checks ACL for public visibility)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectPath = `/objects/${req.params.objectPath}`;
      const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Object Storage - get upload URL (admin only)
  app.post("/api/objects/upload", requireAdmin, async (_req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Object Storage - finalize upload and get object path (admin only)
  app.put("/api/objects/finalize", requireAdmin, async (req, res) => {
    if (!req.body.uploadURL) {
      return res.status(400).json({ error: "uploadURL is required" });
    }
    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.uploadURL,
        {
          owner: "system",
          visibility: "public",
        }
      );
      res.status(200).json({ objectPath });
    } catch (error) {
      console.error("Error finalizing upload:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Article Pipeline - Admin routes
  app.get("/api/admin/pipeline/status", requireAdmin, async (_req, res) => {
    const sources = await storage.getSourceArticles();
    const fetched = sources.filter((s) => s.status === "fetched").length;
    const processing = sources.filter((s) => s.status === "processing").length;
    const published = sources.filter((s) => s.status === "published").length;
    const errors = sources.filter((s) => s.status === "error").length;
    res.json({
      cronRunning: isCronRunning(),
      total: sources.length,
      fetched,
      processing,
      published,
      errors,
    });
  });

  app.get("/api/admin/pipeline/sources", requireAdmin, async (_req, res) => {
    const sources = await storage.getSourceArticles();
    res.json(sources);
  });

  app.post("/api/admin/pipeline/run", requireAdmin, async (_req, res) => {
    try {
      const result = await runFullPipeline();
      res.json({ success: true, ...result });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post("/api/admin/pipeline/process", requireAdmin, async (_req, res) => {
    try {
      const processed = await processNewArticles();
      res.json({ success: true, processed });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post("/api/admin/pipeline/cron/start", requireAdmin, async (_req, res) => {
    startCronJob(10);
    res.json({ success: true, running: true });
  });

  app.post("/api/admin/pipeline/cron/stop", requireAdmin, async (_req, res) => {
    stopCronJob();
    res.json({ success: true, running: false });
  });

  app.delete("/api/admin/pipeline/sources/:id", requireAdmin, async (req, res) => {
    const source = await storage.getSourceArticle(req.params.id);
    if (!source) {
      return res.status(404).json({ error: "Source not found" });
    }
    await storage.updateSourceArticle(req.params.id, { status: "skipped" });
    res.json({ success: true });
  });

  app.post("/api/admin/pipeline/sources/:id/retry", requireAdmin, async (req, res) => {
    const source = await storage.getSourceArticle(req.params.id);
    if (!source) {
      return res.status(404).json({ error: "Source not found" });
    }
    await storage.updateSourceArticle(req.params.id, {
      status: "fetched",
      errorMessage: null,
    });
    res.json({ success: true });
  });

  app.post("/api/admin/bulk-import", requireAdmin, async (req, res) => {
    const count = req.body?.count || 1000;
    res.json({ success: true, message: "Import started" });
    importBulkArticles(count).catch((error) => {
      console.error("Bulk import error:", (error as Error).message);
    });
  });

  app.get("/api/admin/facebook/status", requireAdmin, async (_req, res) => {
    res.json(getFacebookStatus());
  });

  app.post("/api/admin/facebook/enable", requireAdmin, async (_req, res) => {
    if (!isFacebookConfigured()) {
      return res.status(400).json({ error: "Facebook is not configured. Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN environment variables." });
    }
    setFacebookEnabled(true);
    res.json({ success: true, ...getFacebookStatus() });
  });

  app.post("/api/admin/facebook/disable", requireAdmin, async (_req, res) => {
    setFacebookEnabled(false);
    res.json({ success: true, ...getFacebookStatus() });
  });

  app.post("/api/admin/facebook/test", requireAdmin, async (_req, res) => {
    if (!isFacebookConfigured()) {
      return res.status(400).json({ error: "Facebook is not configured. Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN environment variables." });
    }
    const articles = await storage.getArticles(1, 0);
    if (articles.length === 0) {
      return res.status(404).json({ error: "No articles found to test with" });
    }
    const result = await postToFacebook(articles[0]);
    res.json(result);
  });

  app.post("/api/admin/facebook/post/:id", requireAdmin, async (req, res) => {
    if (!isFacebookConfigured()) {
      return res.status(400).json({ error: "Facebook is not configured" });
    }
    const article = await storage.getArticle(req.params.id);
    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }
    const result = await postToFacebook(article);
    res.json(result);
  });

  startCronJob(10);

  backfillMissingImages().catch((err) => {
    console.error("Image backfill error:", (err as Error).message);
  });

  return httpServer;
}
