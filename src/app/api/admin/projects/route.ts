import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAdminLoggedIn } from "@/server/auth/admin";
import {
  getAllProjects,
  getProjectsCollection,
  seedProjectsIfEmpty,
  type PortfolioProject,
} from "@/server/db/projects";

// All admin project APIs check the login cookie first.
// No login = 401, so only Rahad can change projects.

type ProjectInput = Partial<Omit<PortfolioProject, "id" | "createdAt" | "updatedAt">>;

function cleanInput(body: ProjectInput) {
  return {
    title: String(body.title ?? "").trim(),
    description: String(body.description ?? "").trim(),
    image: String(body.image ?? "").trim(),
    liveUrl: String(body.liveUrl ?? "").trim(),
    githubUrl: String(body.githubUrl ?? "").trim(),
    backendGithubUrl: String(body.backendGithubUrl ?? "").trim(),
    tags: Array.isArray(body.tags)
      ? body.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : [],
    featured: Boolean(body.featured),
    visibleOnHome: body.visibleOnHome !== false,
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 99,
  };
}

async function requireAdmin() {
  return isAdminLoggedIn();
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const projects = await getAllProjects();
  if (!projects) {
    return NextResponse.json(
      { error: "Database is not connected. Set MONGODB_URI." },
      { status: 503 },
    );
  }
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const collection = await getProjectsCollection();
  if (!collection) {
    return NextResponse.json({ error: "Database is not connected." }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as ProjectInput & {
    seed?: boolean;
  };

  // One-time seed button: fill the DB with the starter projects.
  if (body.seed) {
    await seedProjectsIfEmpty(collection);
    const projects = await getAllProjects();
    return NextResponse.json({ ok: true, projects });
  }

  const data = cleanInput(body);
  if (!data.title || !data.description) {
    return NextResponse.json(
      { error: "Title and description are required." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const result = await collection.insertOne({
    ...data,
    _id: new ObjectId(),
    createdAt: now,
    updatedAt: now,
  });
  return NextResponse.json({ ok: true, id: result.insertedId.toString() });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const collection = await getProjectsCollection();
  if (!collection) {
    return NextResponse.json({ error: "Database is not connected." }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as ProjectInput & {
    id?: string;
  };
  if (!body.id || !ObjectId.isValid(body.id)) {
    return NextResponse.json({ error: "Missing project id." }, { status: 400 });
  }

  const data = cleanInput(body);
  if (!data.title || !data.description) {
    return NextResponse.json(
      { error: "Title and description are required." },
      { status: 400 },
    );
  }

  await collection.updateOne(
    { _id: new ObjectId(body.id) },
    { $set: { ...data, updatedAt: new Date().toISOString() } },
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const collection = await getProjectsCollection();
  if (!collection) {
    return NextResponse.json({ error: "Database is not connected." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Missing project id." }, { status: 400 });
  }

  await collection.deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
