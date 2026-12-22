import dns from "node:dns";
import mongoose from "mongoose";

const MONGO_OPTIONS = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
};

const isSrvDnsError = (error) => {
  const msg = String(error?.message || "");
  return (
    msg.includes("querySrv") &&
    (error?.code === "ENOTFOUND" ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEOUT" ||
      error?.code === "ESERVFAIL" ||
      error?.code === "EAI_AGAIN" ||
      /ENOTFOUND|ECONNREFUSED|ETIMEOUT|ESERVFAIL|EAI_AGAIN/.test(msg))
  );
};

const applyCustomDns = () => {
  const customServers = process.env.DNS_SERVERS
    ? process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean)
    : ["8.8.8.8", "8.8.4.4"];
  dns.setServers(customServers);
  return customServers;
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not defined.");
  }

  // Always honor explicit custom DNS setting up front
  if (process.env.USE_CUSTOM_DNS === "true") {
    const servers = applyCustomDns();
    console.log(`Using custom DNS servers: ${servers.join(", ")}`);
  }

  try {
    await mongoose.connect(uri, MONGO_OPTIONS);
    console.log("MongoDB connected successfully");
  } catch (error) {
    // Automatically retry SRV lookups with Google Public DNS (restores prior workaround
    // without requiring an env var, while avoiding unnecessary overrides when system DNS works)
    if (process.env.USE_CUSTOM_DNS !== "true" && isSrvDnsError(error)) {
      try {
        const servers = applyCustomDns();
        console.warn(
          `MongoDB SRV lookup failed (${error.message}). Retrying with public DNS (${servers.join(", ")})...`
        );
        await mongoose.connect(uri, MONGO_OPTIONS);
        console.log("MongoDB connected successfully (via fallback DNS)");
        return;
      } catch (retryError) {
        console.error("MongoDB connection error:", retryError.message);
        console.error(
          "Hint: Verify the Atlas cluster is active (not paused/deleted), the MONGODB_URI hostname is correct, and Network Access allows 0.0.0.0/0 — or use the non-SRV standard connection string (mongodb://...)."
        );
        throw retryError;
      }
    }

    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;
