import { spawn } from 'child_process';
import os from "os";

console.log("Starting Local Automation Environment...\n");

const sharedEnv = {
    INNGEST_SIGNING_KEY: '0298ddd2f485802a543f635c826415900145cdeb11f4eee47fc603b9788d72a3',
    INNGEST_EVENT_KEY: '0298ddd2f485802a543f635c826415900145cdeb11f4eee47fc603b9788d72a3'
};

const isWindows = os.platform() === 'win32';
const nodeCmd = isWindows ? 'node.exe' : 'node';
const npxCmd = isWindows ? 'cmd.exe' : 'npx';

// 1. Start the Fastify Server with native Node file watching
// This will automatically restart Fastify when anything in workflows/ changes.
const server = spawn(nodeCmd, ['--watch', '--watch-path=./workflows', 'server.js'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ...sharedEnv,
    INNGEST_BASE_URL: "http://localhost:8288"
  }
});

// 2. Start the Inngest CLI
// We pass --poll-interval 2 so the CLI detects Fastify restarts almost instantly.
const cliArgs = [
  'inngest-cli', 'start',
  '--host', '127.0.0.1',
  '-u', 'http://127.0.0.1:3000/api/inngest',
  '--poll-interval', '2',
  '--sqlite-dir', './inngest-data'
];

const args = isWindows ? ['/c', 'npx', ...cliArgs] : cliArgs;

const cli = spawn(npxCmd, args, {
  stdio: 'inherit',
  env: { 
    ...process.env,
    ...sharedEnv
  }
});

// Graceful cleanup: Kill both child processes if you hit Ctrl+C
process.on('SIGINT', () => {
  console.log("\nShutting down servers...");
  server.kill();
  cli.kill();
  process.exit(0);
});

