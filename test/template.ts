import { Template } from "e2b";

export const template = Template()
  .fromImage("e2bdev/code-interpreter:latest") // already has Node.js + Python
  .runCmd("curl -fsSL https://get.docker.com | sudo sh");
