// Optional hosting binding checked by getDb() at runtime.
declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
  }
}
