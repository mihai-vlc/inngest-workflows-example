import Fastify from 'fastify';
import { Inngest, ConsoleLogger } from 'inngest';
import inngestFastify from "inngest/fastify";
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fastify = Fastify({
    logger: false
}); // Set to true if you want HTTP logs

// Initialize Inngest Client
export const inngest = new Inngest({
    id: 'my-local-automations',
    // logger: new ConsoleLogger({ level: 'debug' })
});

async function loadWorkflows() {
    const workflowsDir = path.join(__dirname, 'workflows');
    const functions = [];

    try {
        // Ensure the directory exists
        await fs.access(workflowsDir);
        const files = await fs.readdir(workflowsDir);

        for (const file of files) {
            if (file.endsWith('.js')) {
                // Dynamically import the file
                const modulePath = `file://${path.join(workflowsDir, file)}`;
                const mod = await import(modulePath);

                // We assume each file exports the Inngest function as the default export
                if (mod.default) {
                    functions.push(mod.default);
                }
            }
        }
        return functions;
    } catch (error) {
        console.log("No workflows folder found, or error reading it.", error.message);
        return [];
    }
}

async function start() {
    const functions = await loadWorkflows();

    fastify.register(inngestFastify, {
        client: inngest,
        functions,
        options: {},
    });

    try {
        await fastify.listen({ port: 3000, host: '127.0.0.1' });
        console.log(`\n🚀 Fastify Server running. Loaded ${functions.length} workflow(s).`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}

start();
