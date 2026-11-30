import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
import { createAppHandler } from "./app.ts";

const port = Number(process.env.PORT ?? "8080");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port");
const current = dirname(fileURLToPath(import.meta.url));
const staticDir = resolve(current, "../../web");
const server = createServer(createAppHandler({ staticDir }));
server.listen(port, "0.0.0.0", () => {
  process.stdout.write(`GRS BUD assessment ready on port ${port}\n`);
});
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
