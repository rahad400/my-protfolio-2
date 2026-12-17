import { MongoClient, type Db } from "mongodb";

// One shared MongoDB connection for projects and Better Auth.
// Connection can be set two ways:
// 1) MONGO_USR + MONGO_PASS + MONGO_CLUSTER (cluster host, e.g.
//    cluster0.xxxxx.mongodb.net) — optional MONGO_DB for db name.
// 2) A full connection string in MONGODB_URI (or MONGO_URL).

export function getMongoUri(): string | null {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (process.env.MONGO_URL) return process.env.MONGO_URL;
  const user = process.env.MONGO_USR;
  const pass = process.env.MONGO_PASS;
  const cluster = process.env.MONGO_CLUSTER;
  if (!user || !pass || !cluster) return null;
  const db = process.env.MONGO_DB || "portfolio";
  return `mongodb+srv://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${cluster}/${db}?retryWrites=true&w=majority`;
}

// Reuse one client between requests (important on Vercel).
const globalForMongo = globalThis as unknown as {
  portfolioMongoClient?: MongoClient;
};

export function getMongoClient(): MongoClient | null {
  const uri = getMongoUri();
  if (!uri) return null;
  if (!globalForMongo.portfolioMongoClient) {
    globalForMongo.portfolioMongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 300000,
    });
  }
  return globalForMongo.portfolioMongoClient;
}

export function getDb(): Db | null {
  const client = getMongoClient();
  return client ? client.db() : null;
}
