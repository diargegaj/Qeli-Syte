import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertArticleSchema, insertCategorySchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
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

  app.post("/api/categories", async (req, res) => {
    const result = insertCategorySchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const category = await storage.createCategory(result.data);
    res.status(201).json(category);
  });

  app.patch("/api/categories/:id", async (req, res) => {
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

  app.delete("/api/categories/:id", async (req, res) => {
    const success = await storage.deleteCategory(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.status(204).send();
  });

  // Articles
  app.get("/api/articles", async (req, res) => {
    const articles = await storage.getArticles();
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

  app.post("/api/articles", async (req, res) => {
    const result = insertArticleSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.message });
    }
    const article = await storage.createArticle(result.data);
    res.status(201).json(article);
  });

  app.patch("/api/articles/:id", async (req, res) => {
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

  app.delete("/api/articles/:id", async (req, res) => {
    const success = await storage.deleteArticle(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.status(204).send();
  });

  return httpServer;
}
