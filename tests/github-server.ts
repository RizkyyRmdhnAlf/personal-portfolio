import { createServer } from "node:http";

// Stands in for the GitHub API, Open-Meteo, and the thumbnails of YouTube in the tests. `node tests/github-server.ts 3211` starts it, and
// PUT /state/<name> picks how it answers, and PUT /weather/<code>?<is_day> the weather. Everything in it is made up.
export type State = "working" | "recent" | "badToken" | "empty" | "failing";

let state: State = "failing";
let weather = { weather_code: 2, is_day: 1 };
const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const owner = "RizkyyRmdhnAlf";

const repositories = ["personal-portfolio", "sample-one", "sample-two"].map((name, index) => ({
  name, html_url: `https://github.com/${owner}/${name}`, description: null, language: "PHP",
  pushed_at: daysAgo(index), fork: false, archived: false,
}));

const events = [1, 2, 3].map((days) => ({
  id: String(days), type: "PushEvent", created_at: daysAgo(days),
  repo: { name: `${owner}/sample-one` }, payload: { ref: "refs/heads/main" },
}));

// 53 weeks up to today, starting on a Sunday like GitHub's own. `count` yesterday and `before` half
// a year ago.
function calendar(count: number, before: number) {
  const days = 52 * 7 + new Date().getUTCDay() + 1;
  const all = Array.from({ length: days }, (_, index) => ({
    date: daysAgo(days - 1 - index).slice(0, 10),
    contributionCount: index === days - 2 ? count : index === days - 180 ? before : 0,
  }));
  const weeks = Array.from({ length: Math.ceil(days / 7) }, (_, week) => ({ contributionDays: all.slice(week * 7, week * 7 + 7) }));
  return { data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: count + before, weeks } } } } };
}

createServer((request, response) => {
  const [path, query] = (request.url ?? "/").split("?");
  const answer = (status: number, body: unknown = {}) => {
    response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
  };
  if (path === "/") return answer(200);
  if (path === "/thumbnail") return response.writeHead(200, { "content-type": "image/png" }).end(pixel);
  if (request.method === "PUT" && path.startsWith("/weather/")) {
    weather = { weather_code: Number(path.split("/").pop()), is_day: Number(query) };
    return answer(200);
  }
  if (request.method === "PUT") {
    state = path.split("/").pop() as State;
    return answer(200);
  }
  // The main site of the tests asks for /none, and never gets an answer.
  if (state === "failing" || path.startsWith("/none/")) return answer(503);
  if (state === "badToken" && request.headers.authorization) return answer(401);
  if (path === "/graphql") return request.headers.authorization ? answer(200, calendar(state === "empty" ? 0 : 12, state === "working" ? 48 : 0)) : answer(401);
  if (path === "/v1/forecast") return answer(200, { current: { temperature_2m: 27.6, ...weather } });
  if (path.endsWith("/repos")) return answer(200, state === "empty" ? [] : repositories);
  if (path.endsWith("/events/public")) return answer(200, state === "empty" ? [] : events);
  answer(404);
}).listen(Number(process.argv[2]));
