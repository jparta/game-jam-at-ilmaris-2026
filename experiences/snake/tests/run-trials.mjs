// Runs Snake bot trials in parallel headless Chrome pages (no dependencies; Node 22+ and Chrome).
// Usage: node run-trials.mjs <jobs.json> <results.jsonl> [workers] [pageUrl]
// jobs.json: [{ id, skill, settings: {..overrides..}, games, options? }]
// Every game is one line in results.jsonl: { id, skill, ...result }. Progress goes to stdout.
// The local server must be running (the "jam-site" configuration, port 5173).
import { spawn } from "node:child_process";
import { readFileSync, appendFileSync, mkdtempSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const [jobsPath, resultsPath, workerArgument, pageUrlArgument] = process.argv.slice(2);
const workerCount = Number(workerArgument || 8);
const pageUrl = pageUrlArgument || "http://localhost:5173/experiences/snake/src/prototype.html?controls=hidden";
// Never overwrite or mix into earlier results (2026-11-30, after a partial run's results were lost):
// a results file that already has content is refused; pick a new name.
if (existsSync(resultsPath) && statSync(resultsPath).size > 0) {
  console.log(`${resultsPath} already has results; give a new file name.`);
  process.exit(1);
}
const harness = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "bot-harness.js"), "utf8");
const jobs = JSON.parse(readFileSync(jobsPath, "utf8"));
const GAMES_PER_CALL = 4;
// The queue: every job split into calls of a few games.
const calls = [];
for (const job of jobs) for (let done = 0; done < job.games; done += GAMES_PER_CALL) calls.push({ job, games: Math.min(GAMES_PER_CALL, job.games - done) });
const totalGames = calls.reduce((sum, call) => sum + call.games, 0);
let finishedGames = 0;
const startTime = Date.now();
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openPage(port) {
  let targets;
  for (let attempt = 0; attempt < 60; attempt++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find(t => t.type === "page")) break; } catch {}
    await sleep(250);
  }
  const socket = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise(resolve => socket.addEventListener("open", resolve));
  let nextId = 1; const pending = new Map();
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
  });
  const send = (method, params = {}) => new Promise(resolve => { const id = nextId++; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => {
    const answer = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (answer.result?.exceptionDetails) throw new Error(answer.result.exceptionDetails.exception?.description || answer.result.exceptionDetails.text);
    return answer.result?.result?.value;
  };
  await send("Page.enable");
  await send("Page.navigate", { url: pageUrl });
  // Wait until the game's own code has run (many Chromes starting at once can be slow).
  for (let attempt = 0; attempt < 120; attempt++) {
    await sleep(500);
    try { if (await evaluate("typeof restartSession === 'function' && typeof settingDefaults === 'function'")) break; } catch {}
  }
  return { evaluate, close: () => socket.close() };
}

// A call that hasn't answered in this long is taken as a stuck or crashed page: its games go back in
// the queue and the worker starts a fresh Chrome (added on 2026-11-30, after a run hung on its last call).
const CALL_TIMEOUT_MILLISECONDS = 120000;
function startChrome(index) {
  const port = 9400 + index * 7 + Math.floor(Math.random() * 300);
  const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", [
    "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "snake-trials-"))}`,
    "--window-size=1174,787", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank",
  ], { stdio: "ignore" });
  return { chrome, port };
}
const withTimeout = (promise, milliseconds) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), milliseconds))]);

async function worker(index) {
  while (calls.length) {
    const { chrome, port } = startChrome(index);
    try {
      const page = await withTimeout(openPage(port), CALL_TIMEOUT_MILLISECONDS);
      await page.evaluate(harness);
      while (calls.length) {
        const call = calls.shift();
        const { job, games } = call;
        const expression = `JSON.stringify(Array.from({ length: ${games} }, () => playBotGame(${job.skill}, ${JSON.stringify(job.settings || {})}, ${JSON.stringify(job.options || {})})))`;
        let rows;
        try { rows = JSON.parse(await withTimeout(page.evaluate(expression), CALL_TIMEOUT_MILLISECONDS)); }
        catch (error) { calls.push(call); throw error; }
        for (const row of rows) appendFileSync(resultsPath, JSON.stringify({ id: job.id, skill: job.skill, ...row }) + "\n");
        finishedGames += rows.length;
        const elapsed = (Date.now() - startTime) / 1000;
        if (index === 0 || calls.length === 0) console.log(`${finishedGames}/${totalGames} games, ${elapsed.toFixed(0)} s, about ${((totalGames - finishedGames) * elapsed / finishedGames / 60).toFixed(1)} min left`);
      }
      page.close();
    } catch (error) {
      console.log(`worker ${index}: ${error.message}; restarting its Chrome`);
    } finally { chrome.kill(); }
  }
}

console.log(`${jobs.length} jobs, ${totalGames} games, ${workerCount} workers`);
await Promise.all(Array.from({ length: workerCount }, (_, index) => worker(index)));
console.log(`done: ${finishedGames}/${totalGames} games in ${((Date.now() - startTime) / 60000).toFixed(1)} min`);
process.exit(0);
