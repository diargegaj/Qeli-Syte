import { storage } from "./storage";
import { log } from "./index";
import { db } from "./db";
import { articles, sourceArticles } from "@shared/schema";

const WP_API_BASE = "https://klankosova.tv/wp-json/wp/v2/posts";
const USER_AGENT = "Mozilla/5.0 (compatible; QeliSyte/1.0; +https://qelisyte.replit.app)";
const PORTAL = "klankosova.tv";

const WP_CATEGORY_MAP: Record<number, { name: string; slug: string; description: string }> = {
  10: { name: "Aktualitet", slug: "aktualitet", description: "Lajme aktuale" },
  2: { name: "Aktualitet", slug: "aktualitet", description: "Lajme aktuale" },
  42571: { name: "Aktualitet", slug: "aktualitet", description: "Lajme aktuale" },
  96: { name: "Botë", slug: "bote", description: "Lajme ndërkombëtare" },
  4951: { name: "Botë", slug: "bote", description: "Lajme ndërkombëtare" },
  18714: { name: "Ekonomi", slug: "ekonomi", description: "Lajme ekonomike" },
  18715: { name: "Ekonomi", slug: "ekonomi", description: "Lajme ekonomike" },
  18716: { name: "Ekonomi", slug: "ekonomi", description: "Lajme ekonomike" },
  18700: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  104: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  4139: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  34: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  30: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  31: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17873: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17869: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  99: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17865: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17866: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  38854: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  38855: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  38857: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  38856: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  38853: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17870: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17871: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  44256: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  58441: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  58854: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  58853: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  17875: { name: "Sport", slug: "sport", description: "Lajme sportive" },
  60: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  18721: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  18720: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  18723: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  18724: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  18705: { name: "Kulturë", slug: "kulture", description: "Lajme nga bota e kulturës" },
  36552: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  51736: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  59020: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  59297: { name: "Shoqëri", slug: "shoqeri", description: "Lajme nga shoqëria" },
  18718: { name: "Shëndetësi", slug: "shendetesi", description: "Lajme nga shëndetësia" },
};

const DEFAULT_CATEGORY = { name: "Aktualitet", slug: "aktualitet", description: "Lajme aktuale" };

function stripHtml(html: string): string {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8230;/g, "...")
    .replace(/\s+/g, " ")
    .trim();
}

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

function mapWpCategories(wpCategoryIds: number[]): { name: string; slug: string; description: string } {
  for (const id of wpCategoryIds) {
    if (WP_CATEGORY_MAP[id]) {
      return WP_CATEGORY_MAP[id];
    }
  }
  return DEFAULT_CATEGORY;
}

async function ensureCategory(categoryInfo: { name: string; slug: string; description: string }): Promise<string> {
  let category = await storage.getCategoryBySlug(categoryInfo.slug);
  if (!category) {
    category = await storage.createCategory({
      name: categoryInfo.name,
      slug: categoryInfo.slug,
      description: categoryInfo.description,
    });
  }
  return category.id;
}

async function ensureAuthor(): Promise<{ authorId: string; authorName: string }> {
  const slug = PORTAL.replace(/\./g, "-");
  let author = await storage.getAuthorBySlug(slug);
  if (!author) {
    author = await storage.createAuthor({
      name: PORTAL,
      slug,
      bio: `Artikuj nga ${PORTAL}`,
      avatarUrl: null,
      email: null,
    });
  }
  return { authorId: author.id, authorName: author.name };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function importBulkArticles(targetCount: number = 1000): Promise<number> {
  log(`Starting bulk import of ${targetCount} articles from ${PORTAL}...`, "bulk-import");

  const { authorId, authorName } = await ensureAuthor();
  let importedCount = 0;
  let page = 1;

  while (importedCount < targetCount) {
    try {
      const url = `${WP_API_BASE}?per_page=100&page=${page}&_embed=wp:featuredmedia`;
      log(`Fetching page ${page} from WP API...`, "bulk-import");

      const response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
        },
      });

      if (!response.ok) {
        if (response.status === 400) {
          log(`Reached end of available pages at page ${page}`, "bulk-import");
          break;
        }
        log(`API error on page ${page}: ${response.status} ${response.statusText}`, "bulk-import");
        break;
      }

      const posts: any[] = await response.json();

      if (!posts || posts.length === 0) {
        log(`No more posts available at page ${page}`, "bulk-import");
        break;
      }

      for (const post of posts) {
        if (importedCount >= targetCount) break;

        try {
          const sourceUrl = post.link;
          const existing = await storage.getSourceArticleByUrl(sourceUrl);
          if (existing) continue;

          const title = stripHtml(post.title?.rendered || "");
          const content = stripHtml(post.content?.rendered || "");
          const excerpt = stripHtml(post.excerpt?.rendered || "");

          if (!title) continue;

          let imageUrl: string | null = null;
          try {
            imageUrl = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;
          } catch {
            imageUrl = null;
          }

          const wpCategories: number[] = post.categories || [];
          const categoryInfo = mapWpCategories(wpCategories);
          const categoryId = await ensureCategory(categoryInfo);

          const slug = generateSlug(title);
          const publishedAt = post.date ? new Date(post.date) : new Date();

          const [article] = await db.insert(articles).values({
            title,
            slug,
            excerpt: excerpt || content.substring(0, 300),
            content,
            imageUrl,
            categoryId,
            authorId,
            author: authorName,
            featured: false,
            viewCount: 0,
            publishedAt,
          }).returning();

          await storage.createSourceArticle({
            sourceUrl,
            sourcePortal: PORTAL,
            rawTitle: title,
            rawContent: content,
            rawExcerpt: excerpt,
            imageUrl,
            status: "published",
            processedArticleId: article.id,
          });

          importedCount++;
        } catch (error) {
          log(`Error importing article: ${(error as Error).message}`, "bulk-import");
        }
      }

      log(`Imported ${importedCount}/${targetCount} articles (page ${page})`, "bulk-import");
      page++;

      if (importedCount < targetCount) {
        await delay(500);
      }
    } catch (error) {
      log(`Error fetching page ${page}: ${(error as Error).message}`, "bulk-import");
      break;
    }
  }

  log(`Bulk import complete: ${importedCount} articles imported`, "bulk-import");
  return importedCount;
}
