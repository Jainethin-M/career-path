import dotenv from "dotenv";
import mongoose from "mongoose";
import { spawn } from "child_process";

// Load only .env as requested
dotenv.config({ path: ".env" });

const uri = process.env.MONGODB_URI;

async function checkDb() {
  if (!uri) {
    console.log("MONGODB_URI not set — skipping DB connectivity check.");
    return;
  }

  const displayHost = (() => {
    try {
      const afterAt = uri.split("@").pop();
      return afterAt ? afterAt.split("/")[0] : uri.split("/")[2] ?? uri;
    } catch {
      return "<unknown-host>";
    }
  })();

  console.log(`Checking MongoDB connectivity to ${displayHost}...`);

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connection successful — will start Next.js");
    await conn.disconnect();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message ?? err);
    console.error("You may still start the app; Next.js will run regardless.");
  }
}

(async () => {
  await checkDb();

  // Use a shell when spawning to avoid spawn EINVAL/ENOENT on some Windows setups
  // Use a single command string with shell:true to avoid passing args together with shell (DEP0190)
  const child = spawn("npm run dev:next", { stdio: "inherit", shell: true });

  child.on("exit", (code) => process.exit(code ?? 0));
})();
