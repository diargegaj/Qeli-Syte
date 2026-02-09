import { storage } from "./storage";
import { fetchAndStoreNewArticles, fetchOgImage } from "./rssFetcher";
import { rewriteArticle } from "./aiRewriter";
import { postArticleToFacebookIfEnabled } from "./facebookPoster";
import { log } from "./index";
import { db } from "./db";
import { articles, sourceArticles } from "@shared/schema";
import { isNull, eq } from "drizzle-orm";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[ëë]/g, "e")
    .replace(/[çç]/g, "c")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80)
    + "-" + Date.now().toString(36);
}

function generateTagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[ëë]/g, "e")
    .replace(/[çç]/g, "c")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const CATEGORY_MAP: Record<string, string> = {
  "politikë": "politike",
  "politike": "politike",
  "ekonomi": "ekonomi",
  "shoqëri": "shoqeri",
  "shoqeri": "shoqeri",
  "botë": "bote",
  "bote": "bote",
  "sport": "sport",
  "kulturë": "kulture",
  "kulture": "kulture",
  "teknologji": "teknologji",
  "shëndetësi": "shendetesi",
  "shendetesi": "shendetesi",
};

async function ensureCategory(categoryName: string): Promise<string> {
  const slug = CATEGORY_MAP[categoryName.toLowerCase()] || categoryName.toLowerCase().replace(/[^\w]/g, "-");

  let category = await storage.getCategoryBySlug(slug);
  if (!category) {
    category = await storage.createCategory({
      name: categoryName,
      slug,
      description: null,
    });
  }
  return category.id;
}

async function ensureAuthor(portal: string): Promise<{ authorId: string; authorName: string }> {
  const slug = portal.replace(/\./g, "-");
  let author = await storage.getAuthorBySlug(slug);
  if (!author) {
    author = await storage.createAuthor({
      name: portal,
      slug,
      bio: `Artikuj nga ${portal}`,
      avatarUrl: null,
      email: null,
    });
  }
  return { authorId: author.id, authorName: author.name };
}

async function ensureTags(tagNames: string[]): Promise<string[]> {
  const tagIds: string[] = [];
  for (const name of tagNames) {
    const slug = generateTagSlug(name);
    if (!slug) continue;
    let tag = await storage.getTagBySlug(slug);
    if (!tag) {
      tag = await storage.createTag({ name, slug });
    }
    tagIds.push(tag.id);
  }
  return tagIds;
}

let isProcessing = false;

export async function processNewArticles(): Promise<number> {
  if (isProcessing) {
    log("Pipeline already running, skipping...", "pipeline");
    return 0;
  }

  isProcessing = true;
  let processedCount = 0;

  try {
    const fetchedArticles = await storage.getSourceArticlesByStatus("fetched");

    const batch = fetchedArticles.slice(0, 3);

    for (const source of batch) {
      try {
        await storage.updateSourceArticle(source.id, { status: "processing" });

        const rewritten = await rewriteArticle(
          source.rawTitle,
          source.rawContent || "",
          source.rawExcerpt || ""
        );

        const categoryId = await ensureCategory(rewritten.suggestedCategory);
        const { authorId, authorName } = await ensureAuthor(source.sourcePortal);
        const tagIds = await ensureTags(rewritten.suggestedTags);
        const slug = generateSlug(rewritten.title);

        const article = await storage.createArticle({
          title: rewritten.title,
          slug,
          excerpt: rewritten.excerpt,
          content: rewritten.content,
          imageUrl: source.imageUrl,
          categoryId,
          authorId,
          author: authorName,
          featured: false,
        });

        if (tagIds.length > 0) {
          await storage.setArticleTags(article.id, tagIds);
        }

        await storage.updateSourceArticle(source.id, {
          status: "published",
          processedArticleId: article.id,
          processedAt: new Date(),
        });

        const fullArticle = await storage.getArticle(article.id);
        if (fullArticle) {
          postArticleToFacebookIfEnabled(fullArticle);
        }

        processedCount++;
        log(`Published article: "${rewritten.title}" from ${source.sourcePortal}`, "pipeline");
      } catch (error) {
        log(`Error processing source ${source.id}: ${(error as Error).message}`, "pipeline");
        await storage.updateSourceArticle(source.id, {
          status: "error",
          errorMessage: (error as Error).message,
        });
      }
    }
  } finally {
    isProcessing = false;
  }

  return processedCount;
}

export async function runFullPipeline(): Promise<{ fetched: number; processed: number }> {
  log("Starting full article pipeline...", "pipeline");

  const fetched = await fetchAndStoreNewArticles();
  const processed = await processNewArticles();

  log(`Pipeline complete: ${fetched} fetched, ${processed} processed`, "pipeline");
  return { fetched, processed };
}

let cronInterval: ReturnType<typeof setInterval> | null = null;

export function startCronJob(intervalMinutes: number = 10): void {
  if (cronInterval) {
    log("Cron job already running", "pipeline");
    return;
  }

  log(`Starting cron job every ${intervalMinutes} minutes`, "pipeline");

  runFullPipeline().catch((err) => {
    log(`Initial pipeline run error: ${(err as Error).message}`, "pipeline");
  });

  cronInterval = setInterval(async () => {
    try {
      await runFullPipeline();
    } catch (error) {
      log(`Cron pipeline error: ${(error as Error).message}`, "pipeline");
    }
  }, intervalMinutes * 60 * 1000);
}

export function stopCronJob(): void {
  if (cronInterval) {
    clearInterval(cronInterval);
    cronInterval = null;
    log("Cron job stopped", "pipeline");
  }
}

export function isCronRunning(): boolean {
  return cronInterval !== null;
}

export async function backfillMissingImages(): Promise<number> {
  log("Starting image backfill for articles missing images...", "pipeline");

  const articlesWithSource = await db
    .select({
      articleId: articles.id,
      sourceUrl: sourceArticles.sourceUrl,
    })
    .from(articles)
    .innerJoin(sourceArticles, eq(sourceArticles.processedArticleId, articles.id))
    .where(isNull(articles.imageUrl));

  let updated = 0;

  for (const row of articlesWithSource) {
    try {
      const imageUrl = await fetchOgImage(row.sourceUrl);
      if (imageUrl) {
        await db.update(articles).set({ imageUrl }).where(eq(articles.id, row.articleId));
        await db.update(sourceArticles).set({ imageUrl }).where(eq(sourceArticles.sourceUrl, row.sourceUrl));
        updated++;
        log(`Backfilled image for article ${row.articleId}`, "pipeline");
      }
    } catch (error) {
      log(`Error backfilling image for ${row.articleId}: ${(error as Error).message}`, "pipeline");
    }
  }

  log(`Image backfill complete: ${updated} articles updated`, "pipeline");
  return updated;
}
