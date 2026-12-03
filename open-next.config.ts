// OpenNext config for the Cloudflare adapter.
// Defaults are fine for this project: static assets served from the CDN,
// dynamic routes run in a Worker, ISR revalidation via the Workers cache.
// See https://opennext.js.org/cloudflare for options.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig();
