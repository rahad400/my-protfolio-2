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

function fallbackAnswer(message: string, facts: string): string {
  const text = message.toLowerCase();
  if (/skill|tech|stack|pare|jan|express|react|next|mongo/.test(text)) {
    const skills = skillCategories
      .map(
        (category) =>
          `${category.title}: ${category.items.map((item) => item.name).join(", ")}`,
      )
      .join("\n");
    return `Rahad-er skills:\n${skills}`;
  }
  if (/project|kaj|work|banai|equipora|banquora|changenest/.test(text)) {
    const projectSection = facts.split("Projects:\n")[1]?.split("\n\n")[0];
    return `Rahad-er projects:\n${projectSection ?? ""}`;
  }
  if (/contact|email|hire|job|linkedin|github|whatsapp|jogajog/.test(text)) {
    return `Rahad-er sathe jogajog:\nEmail: rahad56709@gmail.com\nGitHub: ${contactInfo.github}\nLinkedIn: ${contactInfo.linkedin}\nWhatsApp: ${contactInfo.whatsapp}`;
  }
  if (/ke|who|about|porichoy|bangladesh|developer/.test(text)) {
    return "Rahad ekjon Full-Stack Developer, Bangladesh theke. React, Next.js, TypeScript, Node.js, Express.js ar MongoDB diye web application banay.";
  }
  return "Ami Rahad somporke bolte pari — tar skill, project ba contact niye question koro. Jemon: \"Rahad ki ki pare?\" ba \"Project gula ki ki?\"";
}

async function geminiAnswer(
  message: string,
  facts: string,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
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
                  text: `You are the assistant on Rahad's portfolio website. Answer the visitor's question using ONLY the facts below. Never invent anything. If the answer is not in the facts, say you don't know and suggest contacting Rahad. Reply in the same language the visitor used (English or Bangla/Banglish). Keep it short and friendly. Never call Rahad "junior".\n\nFACTS:\n${facts}\n\nQUESTION: ${message}`,
                },
              ],
            },
          ],
        }),
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return answer || null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const visitorKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  if (isRateLimited(visitorKey)) {
    return NextResponse.json(
      { answer: "Ektu aste — 1 minute-e onek question hoye geche. Ektu pore abar try koro." },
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
      { answer: "Question likho, ami Rahad somporke answer dibo." },
      { status: 400 },
    );
  }

  const facts = await buildPortfolioFacts();
  const answer =
    (await geminiAnswer(message, facts)) ?? fallbackAnswer(message, facts);
  return NextResponse.json({ answer });
}
