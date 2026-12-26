import http from "node:http";
import https from "node:https";

// Loaded into the site's server by playwright.config.ts: the thumbnails of the songs come from
// github-server.ts instead of YouTube.
const request = https.request;
https.request = (...args) =>
  args[0]?.hostname === "i.ytimg.com" ? http.request("http://localhost:3211/thumbnail", args.at(-1)) : request(...args);
