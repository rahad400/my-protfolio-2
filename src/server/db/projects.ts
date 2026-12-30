import { ObjectId, type Collection } from "mongodb";
import { getMongoClient } from "@/server/db/mongodb";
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

export async function getProjectsCollection(): Promise<Collection<ProjectDocument> | null> {
  const client = getMongoClient();
  if (!client) return null;
  try {
    await client.connect();
    return client.db().collection<ProjectDocument>(COLLECTION);
  } catch {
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
    liveUrl: "https://fit-log-gamma-ten.vercel.app/",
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

// Homepage order Rahad chose: 1 BANQUORA, 2 ChangeNest, 3 Equipora.
// Make sure both new projects exist once (no duplicate).
async function ensureHomepageProjects(
  collection: Collection<ProjectDocument>,
): Promise<void> {
  const now = new Date().toISOString();
  const wanted = [
    {
      title: "BANQUORA",
      description:
        "Full-stack catering platform with Customer, Manager and Admin dashboards, role-based auth, package booking, pay-after-completion payment, reviews and an Ask catering assistant.",
      image: "/projects/banquora.svg",
      liveUrl: "https://banquora-phi.vercel.app",
      githubUrl: "https://github.com/rahad400/banquora",
      backendGithubUrl: "https://github.com/rahad400/banquora_server",
      tags: ["Next.js", "TypeScript", "Express.js", "MongoDB", "Better Auth"],
      order: 1,
    },
    {
      title: "ChangeNest",
      description:
        "Volunteer events platform where people can discover community events, join as volunteers and create social impact together.",
      image: "/projects/changenest.svg",
      liveUrl: "https://changenest.vercel.app",
      githubUrl: "https://github.com/rahad400/changenest",
      backendGithubUrl: "",
      tags: ["Next.js", "TypeScript", "Express.js", "MongoDB"],
      order: 2,
    },
  ];
  for (const project of wanted) {
    const existing = await collection.findOne({
      title: { $regex: `^${project.title}$`, $options: "i" },
    });
    if (existing) {
      await collection.updateOne(
        { _id: existing._id },
        { $set: { featured: true, visibleOnHome: true, order: project.order } },
      );
    } else {
      await collection.insertOne({
        _id: new ObjectId(),
        ...project,
        featured: true,
        visibleOnHome: true,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
  await collection.updateMany(
    { title: { $regex: "^equipora$", $options: "i" } },
    { $set: { featured: true, visibleOnHome: true, order: 3 } },
  );
  // Fit-Log: projects page only, with its live link, no duplicate.
  const fitLogs = await collection
    .find({ title: { $regex: "^fit-log$", $options: "i" } })
    .sort({ createdAt: 1 })
    .toArray();
  const fitLog = {
    title: "Fit-Log",
    description:
      "Workout library website to browse workouts, build a personal plan and save exercises — train with intent and log every set.",
    image: "/projects/fit-log.svg",
    liveUrl: "https://fit-log-gamma-ten.vercel.app/",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    featured: false,
    visibleOnHome: false,
    order: 4,
    updatedAt: now,
  };
  if (fitLogs.length > 0) {
    await collection.updateOne({ _id: fitLogs[0]._id }, { $set: fitLog });
    const duplicateIds = fitLogs.slice(1).map((doc) => doc._id);
    if (duplicateIds.length > 0) {
      await collection.deleteMany({ _id: { $in: duplicateIds } });
    }
  } else {
    await collection.insertOne({
      _id: new ObjectId(),
      ...fitLog,
      githubUrl: "",
      backendGithubUrl: "",
      createdAt: now,
    });
  }
  // Homepage shows only these 3, in this order.
  await collection.updateMany(
    {
      title: {
        $not: { $regex: "^(banquora|changenest|equipora)$", $options: "i" },
      },
    },
    { $set: { visibleOnHome: false } },
  );
}

export async function getAllProjects(): Promise<PortfolioProject[] | null> {
  const collection = await getProjectsCollection();
  if (!collection) return null;
  try {
    await seedProjectsIfEmpty(collection);
    await ensureHomepageProjects(collection);
    const docs = await collection
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();
    return docs.map(toProject);
  } catch {
    return null;
  }
}

function toPublicProject(project: PortfolioProject): Project {
  return {
    title: project.title,
    description: project.description,
    tags: project.tags,
    image: project.image || undefined,
    liveUrl: project.liveUrl || undefined,
    githubUrl: project.githubUrl || undefined,
    backendGithubUrl: project.backendGithubUrl || undefined,
    featured: project.featured,
  };
}

function sortForDisplay(projects: PortfolioProject[]): PortfolioProject[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.order - b.order;
  });
}

// Homepage list: only the projects Rahad selected in /admin
// (visibleOnHome), featured first, then order, maximum 3.
// Falls back to static data when the DB is empty/unavailable.
export async function getHomeProjects(): Promise<Project[]> {
  const all = await getAllProjects();
  if (!all || all.length === 0) return [...staticProjects].slice(0, 3);

  const visible = sortForDisplay(all.filter((project) => project.visibleOnHome));

  if (visible.length === 0) return [...staticProjects].slice(0, 3);

  return visible.slice(0, 3).map(toPublicProject);
}

// Projects page list: every project, selected for homepage or not.
export async function getAllPublicProjects(): Promise<Project[]> {
  const all = await getAllProjects();
  if (!all || all.length === 0) return [...staticProjects];

  return sortForDisplay(all).map(toPublicProject);
}
