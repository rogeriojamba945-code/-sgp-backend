import { Elysia } from "elysia";

export const securityPlugin = new Elysia({ name: "security-plugin" })
  .onRequest(({ set }) => {
    set.headers["X-Frame-Options"]            = "DENY";
    set.headers["X-Content-Type-Options"]     = "nosniff";
    set.headers["Strict-Transport-Security"]  = "max-age=31536000; includeSubDomains";
    set.headers["X-XSS-Protection"]           = "1; mode=block";
    set.headers["Cross-Origin-Opener-Policy"] = "same-origin";
    set.headers["Referrer-Policy"]            = "strict-origin-when-cross-origin";
    set.headers["X-Powered-By"]               = "";
  });
