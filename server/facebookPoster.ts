import type { ArticleWithCategory } from "@shared/schema";
import fs from "fs";
import path from "path";

const GRAPH_API_BASE = "https://graph.facebook.com/v19.0";
const STATE_FILE = path.join(process.cwd(), ".facebook-enabled");

function getConfig() {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  return { pageId, accessToken };
}

export function isFacebookConfigured(): boolean {
  const { pageId, accessToken } = getConfig();
  return !!(pageId && accessToken);
}

function readEnabledState(): boolean {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const data = fs.readFileSync(STATE_FILE, "utf-8").trim();
      return data === "true";
    }
  } catch {}
  return false;
}

function writeEnabledState(enabled: boolean): void {
  try {
    fs.writeFileSync(STATE_FILE, enabled ? "true" : "false", "utf-8");
  } catch (err) {
    console.error("[facebook] Failed to persist enabled state:", err);
  }
}

export function isFacebookEnabled(): boolean {
  return readEnabledState() && isFacebookConfigured();
}

export function setFacebookEnabled(enabled: boolean): void {
  writeEnabledState(enabled);
}

export function getFacebookStatus() {
  const { pageId } = getConfig();
  return {
    configured: isFacebookConfigured(),
    enabled: isFacebookEnabled(),
    pageId: pageId || null,
  };
}

function buildArticleUrl(article: ArticleWithCategory): string {
  const baseUrl = process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : process.env.REPLIT_DEPLOYMENT_URL
      ? `https://${process.env.REPLIT_DEPLOYMENT_URL}`
      : "https://qelisyte.replit.app";
  return `${baseUrl}/artikull/${article.slug}`;
}

function buildPostMessage(article: ArticleWithCategory): string {
  const categoryName = article.category?.name || "";
  const excerpt = article.excerpt
    ? article.excerpt.replace(/&hellip;|&amp;|&lt;|&gt;|&quot;/g, "").substring(0, 200)
    : "";

  let message = "";
  if (categoryName) {
    message += `${categoryName.toUpperCase()}\n\n`;
  }
  message += article.title;
  if (excerpt) {
    message += `\n\n${excerpt}...`;
  }
  message += `\n\nLexo me shume: ${buildArticleUrl(article)}`;

  return message;
}

export async function postToFacebook(article: ArticleWithCategory): Promise<{ success: boolean; postId?: string; error?: string }> {
  if (!isFacebookConfigured()) {
    return { success: false, error: "Facebook is not configured. Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN." };
  }

  const { pageId, accessToken } = getConfig();
  if (!pageId || !accessToken) {
    return { success: false, error: "Missing Facebook Page ID or Access Token" };
  }

  try {
    const message = buildPostMessage(article);
    const articleUrl = buildArticleUrl(article);

    const body: Record<string, string> = {
      message,
      link: articleUrl,
      access_token: accessToken,
    };

    console.log(`[facebook] Posting article "${article.title}" to page ${pageId}...`);

    const response = await fetch(`${GRAPH_API_BASE}/${pageId}/feed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json() as { id?: string; error?: { message: string } };

    if (!response.ok) {
      const errorMsg = data.error?.message || `HTTP ${response.status}`;
      console.error(`[facebook] Failed to post: ${errorMsg}`);
      return { success: false, error: errorMsg };
    }

    console.log(`[facebook] Posted article "${article.title}" - Post ID: ${data.id}`);
    return { success: true, postId: data.id };
  } catch (error) {
    const errorMsg = (error as Error).message;
    console.error(`[facebook] Error posting: ${errorMsg}`);
    return { success: false, error: errorMsg };
  }
}

export async function postArticleToFacebookIfEnabled(article: ArticleWithCategory): Promise<void> {
  if (!isFacebookEnabled()) {
    console.log(`[facebook] Auto-post skipped (not enabled) for "${article.title}"`);
    return;
  }

  const result = await postToFacebook(article);
  if (result.success) {
    console.log(`[facebook] Auto-posted: "${article.title}"`);
  } else {
    console.error(`[facebook] Auto-post failed for "${article.title}": ${result.error}`);
  }
}
