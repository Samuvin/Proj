import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable");
  }
  if (process.env.NODE_ENV === "development" && global._mongoClientPromise !== undefined) {
    return global._mongoClientPromise;
  }
  const options: { tlsAllowInvalidCertificates?: boolean } = {};
  if (process.env.NODE_ENV === "development" && process.env.MONGODB_TLS_INSECURE === "1") {
    options.tlsAllowInvalidCertificates = true;
  }
  const promise = new MongoClient(uri, options).connect();
  if (process.env.NODE_ENV === "development") {
    global._mongoClientPromise = promise;
  }
  return promise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}
