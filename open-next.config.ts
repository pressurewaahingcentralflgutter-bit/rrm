// OpenNext Cloudflare adapter configuration.
// See https://opennext.js.org/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
	// R2 incremental cache — the OpenNext default. Holds ISR/SSG cache entries
	// so they persist between Worker requests. Requires the R2 bucket bound as
	// NEXT_INC_CACHE_R2_BUCKET in wrangler.jsonc (create it before deploying:
	//   npx wrangler r2 bucket create rrm-opennext-cache
	// ).
	// See https://opennext.js.org/cloudflare/caching
	incrementalCache: r2IncrementalCache,
});
