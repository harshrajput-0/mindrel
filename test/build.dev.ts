import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { Template, defaultBuildLogger } from "e2b";
import { template } from "./template";

Template.build(template, "nextjs-docker", {
  cpuCount: 2,
  memoryMB: 2048,
  onBuildLogs: defaultBuildLogger(),
});
