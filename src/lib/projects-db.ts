import { MongoClient, ObjectId, type Collection } from "mongodb";
import { projects as staticProjects } from "@/data/projects";
import type { Project } from "@/types";

// Projects live in MongoDB so Rahad can add/edit them from /admin
// without touching code. If the database is not set up yet (or is
// down), the homepage falls back to the static list in
// src/data/projects.ts so the site never breaks.

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  image: string;
  liveUrl: string;
  githubUrl: string;
  backendGithubUrl: string;
  tags: string[];
  featured: boolean;
  visibleOnHome: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

type ProjectDocument = Omit<PortfolioProject, "id"> & { _id: ObjectId };

const COLLECTION = "portfolio_projects";

// Reuse one MongoDB connection between requests (important on Vercel).
const globalForMongo = globalThis as unknown as {
  portfolioMongoClient?: Promise<MongoClient>;
};

// Database connection can be set two ways:
// 1) MONGO_USR + MONGO_PASS + MONGO_CLUSTER (cluster host, e.g.
//    cluster0.xxxxx.mongodb.net) — optional MONGO_DB for db name.
// 2) A full MONGODB_URI connection string.
function getMongoUri(): string | null {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  const user = process.env.MONGO_USR;
  const pass = process.env.MONGO_PASS;
  const cluster = process.env.MONGO_CLUSTER;
  if (!user || !pass || !cluster) return null;
  const db = process.env.MONGO_DB || "portfolio";
  return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${cluster}/${db}?retryWrites=true&w=majority`;
}

function getClient(): Promise<MongoClient> | null {
  const uri = getMongoUri();
  if (!uri) return null;
  if (!globalForMongo.portfolioMongoClient) {
    globalForMongo.portfolioMongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
    }).connect();
  }
  return globalForMongo.portfolioMongoClient;
}

export async function getProjectsCollection(): Promise<Collection<ProjectDocument> | null> {
  const clientPromise = getClient();
  if (!clientPromise) return null;
  try {
    const client = await clientPromise;
    return client.db().collection<ProjectDocument>(COLLECTION);
  } catch {
    // Reset so the next request can try connecting again.
    globalForMongo.portfolioMongoClient = undefined;
    return null;
  }
}

function toProject(doc: ProjectDocument): PortfolioProject {
  const { _id, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

// First-time content: Equipora first, then the existing static
// projects, then Fit-Log. Used when the collection is empty.
const seedProjects: Omit<PortfolioProject, "id" | "createdAt" | "updatedAt">[] = [
  {
    title: "Equipora",
    description:
      "Full-stack equipment rental platform with Customer, Owner and Admin dashboards, JWT role-based auth, Google login, booking flow and Stripe Checkout payments.",
    image: "",
    liveUrl: "https://equipora-three.vercel.app",
    githubUrl: "https://github.com/rahad400/equipora",
    backendGithubUrl: "https://github.com/rahad400/equipora-server",
    tags: ["Next.js", "TypeScript", "Express.js", "MongoDB", "Stripe"],
    featured: true,
    visibleOnHome: true,
    order: 1,
  },
  ...staticProjects.map((project, index) => ({
    title: project.title,
    description: project.description,
    image: project.image ?? "",
    liveUrl: project.liveUrl ?? "",
    githubUrl: project.githubUrl ?? "",
    backendGithubUrl: "",
    tags: [...project.tags],
    featured: Boolean(project.featured),
    visibleOnHome: true,
    order: index + 2,
  })),
  {
    title: "Fit-Log",
    description:
      "Workout tracking website built with Next.js and TypeScript — workout management, state handling and a responsive Tailwind CSS interface.",
    image: "/projects/fit-log.svg",
    liveUrl: "",
    githubUrl: "",
    backendGithubUrl: "",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    featured: false,
    visibleOnHome: true,
    order: 10,
  },
];

export async function seedProjectsIfEmpty(
  collection: Collection<ProjectDocument>,
): Promise<void> {
  const count = await collection.countDocuments();
  if (count > 0) return;
  const now = new Date().toISOString();
  await collection.insertMany(
    seedProjects.map((project) => ({
      ...project,
      _id: new ObjectId(),
      createdAt: now,
      updatedAt: now,
    })),
  );
}

export async function getAllProjects(): Promise<PortfolioProject[] | null> {
  const collection = await getProjectsCollection();
  if (!collection) return null;
  try {
    await seedProjectsIfEmpty(collection);
    const docs = await collection
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();
    return docs.map(toProject);
  } catch {
    return null;
  }
}

// Homepage list: visible projects only, featured first, then order.
// Falls back to static data when the DB is empty/unavailable.
export async function getHomeProjects(): Promise<Project[]> {
  const all = await getAllProjects();
  if (!all || all.length === 0) return [...staticProjects];

  const visible = all
    .filter((project) => project.visibleOnHome)
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.order - b.order;
    });

  if (visible.length === 0) return [...staticProjects];

  return visible.map((project) => ({
    title: project.title,
    description: project.description,
    tags: project.tags,
    image: project.image || undefined,
    liveUrl: project.liveUrl || undefined,
    githubUrl: project.githubUrl || undefined,
    backendGithubUrl: project.backendGithubUrl || undefined,
    featured: project.featured,
  }));
}
