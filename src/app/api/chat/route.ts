import { NextResponse } from "next/server";
import { contactInfo } from "@/data/contact";
import { skillCategories } from "@/data/skills";
import { getAllPublicProjects } from "@/server/db/projects";

// "Ask AI" chatbot about Rahad. Answers come only from real portfolio
// data (projects from the database, skills, contact links).
// If GEMINI_API_KEY is set in the environment, Gemini writes the
// answer from that data. Without a key, a simple keyword fallback
// answers, so the bot always works. The key is never in code/chat.

const MAX_MESSAGE_LENGTH = 500;
const RATE_LIMIT = 10; // messages
const RATE_WINDOW_MS = 60 * 1000; // per minute, per visitor

const recentRequests = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const times = (recentRequests.get(key) ?? []).filter(
    (time) => now - time < RATE_WINDOW_MS,
  );
  times.push(now);
  recentRequests.set(key, times);
  return times.length > RATE_LIMIT;
}

async function buildPortfolioFacts(): Promise<string> {
  const skills = skillCategories
    .map(
      (category) =>
        `${category.title}: ${category.items.map((item) => item.name).join(", ")}`,
    )
    .join("\n");
  const projects = await getAllPublicProjects();
  const projectText = projects
    .map(
      (project) =>
        `- ${project.title}: ${project.description} Tech: ${project.tags.join(", ")}.${project.liveUrl ? ` Live: ${project.liveUrl}` : ""}${project.githubUrl ? ` GitHub: ${project.githubUrl}` : ""}`,
    )
    .join("\n");
  return [
    "Rahad is a Full-Stack Developer from Bangladesh.",
    `Skills:\n${skills}`,
    `Projects:\n${projectText}`,
    `Contact: email rahad56709@gmail.com, GitHub ${contactInfo.github}, LinkedIn ${contactInfo.linkedin}, WhatsApp ${contactInfo.whatsapp}`,
    "Portfolio: https://rahad-one-lac.vercel.app/",
  ].join("\n\n");
}

// Default language is English. If the visitor writes in Bangla or
// Banglish, answer in Bangla; otherwise answer in English.
function isBangla(message: string): boolean {
  return /[\u0980-\u09FF]|\b(ki|kivabe|kemon|pare|jan|kaj|banai|jogajog|somporke|gula|korbo|acho|tumi)\b/i.test(
    message,
  );
}

function fallbackAnswer(message: string, facts: string): string {
  const text = message.toLowerCase();
  const bangla = isBangla(message);
  if (/skill|tech|stack|pare|jan|express|react|next|mongo/.test(text)) {
    const skills = skillCategories
      .map(
        (category) =>
          `${category.title}: ${category.items.map((item) => item.name).join(", ")}`,
      )
      .join("\n");
    return bangla
      ? `Rahad-er skills:\n${skills}`
      : `Rahad's skills:\n${skills}`;
  }
  if (/project|kaj|work|banai|equipora|banquora|changenest/.test(text)) {
    const projectSection = facts.split("Projects:\n")[1]?.split("\n\n")[0];
    return bangla
      ? `Rahad-er projects:\n${projectSection ?? ""}`
      : `Rahad's projects:\n${projectSection ?? ""}`;
  }
  if (/contact|email|hire|job|linkedin|github|whatsapp|jogajog/.test(text)) {
    return bangla
      ? `Rahad-er sathe jogajog:\nEmail: rahad56709@gmail.com\nGitHub: ${contactInfo.github}\nLinkedIn: ${contactInfo.linkedin}\nWhatsApp: ${contactInfo.whatsapp}`
      : `Contact Rahad:\nEmail: rahad56709@gmail.com\nGitHub: ${contactInfo.github}\nLinkedIn: ${contactInfo.linkedin}\nWhatsApp: ${contactInfo.whatsapp}`;
  }
  if (/ke|who|about|porichoy|bangladesh|developer/.test(text)) {
    return bangla
      ? "Rahad ekjon Full-Stack Developer, Bangladesh theke. React, Next.js, TypeScript, Node.js, Express.js ar MongoDB diye web application banay."
      : "Rahad is a Full-Stack Developer from Bangladesh. He builds web applications with React, Next.js, TypeScript, Node.js, Express.js and MongoDB.";
  }
  return bangla
    ? "Ami Rahad somporke bolte pari — tar skill, project ba contact niye question koro. Jemon: \"Rahad ki ki pare?\" ba \"Project gula ki ki?\""
    : "I can tell you about Rahad — ask me about his skills, projects or contact info. For example: \"What skills does Rahad have?\" or \"What projects has Rahad built?\"";
}

async function geminiAnswer(
  message: string,
  facts: string,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("Ask chat: GEMINI_API_KEY is not set, using fallback");
    return null;
  }
  // Try current models first. gemini-2.0-flash was retired, which made
  // every call fail and silently fall back.
  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
  for (const model of models) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are the assistant on Rahad's portfolio website. Answer the visitor's question using ONLY the facts below. Never invent anything. If the answer is not in the facts, say you don't know and suggest contacting Rahad. Your default language is English: always reply in English unless the visitor clearly writes in Bangla or Banglish, in which case reply in Bangla. Keep it short and friendly. Never call Rahad "junior".\n\nFACTS:\n${facts}\n\nQUESTION: ${message}`,
                },
              ],
            },
          ],
        }),
      },
    );
    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(
        `Ask chat: Gemini ${model} failed ${response.status}: ${errorText.slice(0, 300)}`,
      );
      continue;
    }
    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (answer) return answer;
    console.error(`Ask chat: Gemini ${model} returned no answer text`);
  } catch (error) {
    console.error(`Ask chat: Gemini ${model} error`, error);
  }
  }
  return null;
}

export async function POST(request: Request) {
  const visitorKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  if (isRateLimited(visitorKey)) {
    return NextResponse.json(
      { answer: "Too many questions in one minute. Please try again shortly." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    message?: string;
  } | null;
  const message =
    typeof body?.message === "string"
      ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH)
      : "";
  if (!message) {
    return NextResponse.json(
      { answer: "Please type a question about Rahad." },
      { status: 400 },
    );
  }

  const facts = await buildPortfolioFacts();
  const gemini = await geminiAnswer(message, facts);
  const answer = gemini ?? fallbackAnswer(message, facts);
  return NextResponse.json({ answer, source: gemini ? "gemini" : "fallback" });
}
