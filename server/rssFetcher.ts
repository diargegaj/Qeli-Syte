import Parser from "rss-parser";
import { storage } from "./storage";
import { log } from "./index";

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; QeliSyte/1.0; +https://qelisyte.replit.app)",
  },
});

export interface RSSSource {
  name: string;
  feedUrl: string;
  portal: string;
}

const RSS_SOURCES: RSSSource[] = [
  {
    name: "Klan Kosova",
    feedUrl: "https://klankosova.tv/feed/",
    portal: "klankosova.tv",
  },
];

export interface FetchedItem {
  title: string;
  link: string;
  content: string;
  excerpt: string;
  imageUrl: string | null;
  portal: string;
  pubDate: string | null;
}

function extractImageFromContent(content: string): string | null {
  const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch ? imgMatch[1] : null;
}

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
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchRSSFeeds(): Promise<FetchedItem[]> {
  const allItems: FetchedItem[] = [];

  for (const source of RSS_SOURCES) {
    try {
      log(`Fetching RSS feed from ${source.name}...`, "rss");
      const feed = await parser.parseURL(source.feedUrl);

      for (const item of feed.items) {
        if (!item.link || !item.title) continue;

        const contentEncoded = (item as any)["content:encoded"] || item.content || "";
        const rawContent = stripHtml(contentEncoded);
        const excerpt = item.contentSnippet
          ? item.contentSnippet.substring(0, 300)
          : rawContent.substring(0, 300);

        const imageUrl =
          (item as any).enclosure?.url ||
          extractImageFromContent(contentEncoded) ||
          null;

        allItems.push({
          title: item.title,
          link: item.link,
          content: rawContent,
          excerpt,
          imageUrl,
          portal: source.portal,
          pubDate: item.pubDate || null,
        });
      }

      log(`Fetched ${feed.items.length} items from ${source.name}`, "rss");
    } catch (error) {
      log(`Error fetching RSS from ${source.name}: ${(error as Error).message}`, "rss");
    }
  }

  return allItems;
}

export async function fetchAndStoreNewArticles(): Promise<number> {
  const items = await fetchRSSFeeds();
  let newCount = 0;

  for (const item of items) {
    const existing = await storage.getSourceArticleByUrl(item.link);
    if (existing) continue;

    try {
      await storage.createSourceArticle({
        sourceUrl: item.link,
        sourcePortal: item.portal,
        rawTitle: item.title,
        rawContent: item.content,
        rawExcerpt: item.excerpt,
        imageUrl: item.imageUrl,
        status: "fetched",
      });
      newCount++;
    } catch (error) {
      log(`Error storing source article: ${(error as Error).message}`, "rss");
    }
  }

  log(`Stored ${newCount} new source articles`, "rss");
  return newCount;
}
