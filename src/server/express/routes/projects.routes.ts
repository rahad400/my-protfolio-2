import { Router, type Request, type Response } from "express";
import type { Project } from "@/types";
import { getAllPublicProjects, getHomeProjects } from "../../db/projects";

// Public project list. Cached in memory for 60 seconds so many
// visitors at once still get a fast response without hitting MongoDB
// on every request.

const router = Router();

type ProjectsCache = { at: number; all: Project[]; home: Project[] };
let cache: ProjectsCache | null = null;
const CACHE_MS = 60 * 1000;

async function getCachedProjects() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const [all, home] = await Promise.all([
    getAllPublicProjects(),
    getHomeProjects(),
  ]);
  cache = { at: Date.now(), all, home };
  return cache;
}

router.get("/", async (_req: Request, res: Response) => {
  const { all } = await getCachedProjects();
  res.json(all);
});

router.get("/home", async (_req: Request, res: Response) => {
  const { home } = await getCachedProjects();
  res.json(home);
});

export default router;
