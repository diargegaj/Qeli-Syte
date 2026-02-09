import OpenAI from "openai";
import { log } from "./index";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface RewrittenArticle {
  title: string;
  excerpt: string;
  content: string;
  suggestedCategory: string;
  suggestedTags: string[];
}

export async function rewriteArticle(
  rawTitle: string,
  rawContent: string,
  rawExcerpt: string
): Promise<RewrittenArticle> {
  const systemPrompt = `Ti je një gazetar profesionist shqiptar. Detyra jote është të rishkruash artikuj lajmesh në gjuhën shqipe.

Rregullat:
1. Rishkruaje titullin për ta bërë më tërheqës dhe informativ
2. Shkruaj një përmbledhje (excerpt) të shkurtër prej 1-2 fjalish
3. Rishkruaje përmbajtjen e plotë në mënyrë profesionale, duke ruajtur faktet e sakta
4. Sugjeromë kategorinë më të përshtatshme nga këto: Politikë, Ekonomi, Shoqëri, Botë, Sport, Kulturë, Teknologji, Shëndetësi
5. Sugjeromë 2-4 etiketa (tags) relevante

Përgjigju VETËM në formatin JSON si më poshtë (pa komente apo tekst shtesë):
{
  "title": "Titulli i ri",
  "excerpt": "Përmbledhja e shkurtër",
  "content": "Përmbajtja e plotë e rishkruar...",
  "suggestedCategory": "Politikë",
  "suggestedTags": ["etiketa1", "etiketa2"]
}`;

  const userPrompt = `Rishkruaje këtë artikull:

TITULLI: ${rawTitle}

PËRMBLEDHJA: ${rawExcerpt}

PËRMBAJTJA: ${rawContent}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const resultText = response.choices[0]?.message?.content || "";
    const parsed = JSON.parse(resultText) as RewrittenArticle;

    if (!parsed.title || !parsed.content || !parsed.excerpt) {
      throw new Error("AI response missing required fields");
    }

    return parsed;
  } catch (error) {
    log(`AI rewrite error: ${(error as Error).message}`, "ai");
    throw error;
  }
}
