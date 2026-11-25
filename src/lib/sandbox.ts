import "server-only";
import { Sandbox } from "@e2b/code-interpreter";

// Basic sandbox creation — plain code-interpreter template
export async function createSandbox() {
  const sbx = await Sandbox.create({
    apiKey: process.env.E2B_API_KEY,
  });
  return sbx;
}

// Quick sanity check that sandbox creation + code execution works
export async function testSandbox() {
  const sbx = await createSandbox();
  console.log("Sandbox created:", sbx.sandboxId);

  const execution = await sbx.runCode('print("sandbox is alive")');

  await sbx.kill();

  return execution.logs;
}

// Creates a sandbox from your custom Docker-enabled template,
// scaffolds a Next.js app, builds it in Docker, and runs it
export async function createNextjsDockerSandbox() {
  const sbx = await Sandbox.create("nextjs-docker", {
    apiKey: process.env.E2B_API_KEY,
    timeoutMs: 5 * 60_000, // Docker builds take longer than default
    network: {
      allowPublicTraffic: true,
    },
  });
  console.log("Sandbox running:", sbx.sandboxId);

  // Scaffold a Next.js app inside the sandbox
  await sbx.commands.run(
    "npx --yes create-next-app@latest app --ts --eslint --app --no-tailwind --use-npm --import-alias '@/*'",
    { timeoutMs: 120_000 },
  );

  // Write a Dockerfile for that app
  await sbx.files.write(
    "/home/user/app/Dockerfile",
    `FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]`,
  );

  // Build and run the container
  await sbx.commands.run("sudo docker build -t nextjs-app /home/user/app", {
    timeoutMs: 180_000,
  });
  await sbx.commands.run("sudo docker run -d -p 3000:3000 nextjs-app");

  // Public preview URL
  const host = sbx.getHost(3000);
  const url = `https://${host}`;
  console.log("Preview URL:", url);

  return { sandboxId: sbx.sandboxId, url };
}
