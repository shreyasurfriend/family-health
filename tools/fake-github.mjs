// Fake GitHub contents API for testing sync. Like the real one: files over 1 MB come back with
// empty "content" and must be fetched from /git/blobs/:sha. PUT checks sha (409/422).
import http from "node:http";
import crypto from "node:crypto";
const files = new Map(); let puts = 0;
const send = (res, code, obj) => { res.writeHead(code, {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Accept, Content-Type, X-GitHub-Api-Version", "Access-Control-Allow-Methods": "GET, PUT, OPTIONS"});
  res.end(JSON.stringify(obj)); };
http.createServer((req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.url === "/debug") return send(res, 200, {puts, files: [...files].map(([k, v]) => ({path: k, bytes: Buffer.from(v.b64, "base64").length,
    head: Buffer.from(v.b64, "base64").subarray(0, 200).toString("latin1")}))});
  if (req.headers.authorization !== "Bearer test-token") return send(res, 401, {message: "Bad credentials"});
  const blob = req.url.match(/^\/repos\/me\/health-data\/git\/blobs\/([0-9a-f]+)$/);
  if (blob) { const f = [...files.values()].find(v => v.sha === blob[1]); return f ? send(res, 200, {sha: f.sha, content: f.b64, encoding: "base64"}) : send(res, 404, {message: "Not Found"}); }
  const m = req.url.match(/^\/repos\/me\/health-data\/contents\/(.+)$/);
  if (!m) return send(res, 404, {message: "Not Found"});
  const key = decodeURIComponent(m[1]);
  if (req.method === "GET") {
    const f = files.get(key); if (!f) return send(res, 404, {message: "Not Found"});
    const size = Buffer.from(f.b64, "base64").length;
    return send(res, 200, {sha: f.sha, size, content: size > 1024 * 1024 ? "" : f.b64.replace(/(.{60})/g, "$1\n"), encoding: size > 1024 * 1024 ? "none" : "base64"});
  }
  let body = ""; req.on("data", c => body += c); req.on("end", () => {
    const j = JSON.parse(body), f = files.get(key);
    if (f && !j.sha) return send(res, 422, {message: "sha wasn't supplied"});
    if (f && j.sha !== f.sha) return send(res, 409, {message: "does not match"});
    const sha = crypto.createHash("sha1").update(j.content).digest("hex");
    files.set(key, {sha, b64: j.content}); puts++;
    send(res, f ? 200 : 201, {content: {sha}});
  });
}).listen(8770, "127.0.0.1", () => console.log("fake github on 8770"));
