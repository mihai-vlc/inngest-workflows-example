import { cron } from "inngest";
import { inngest } from "../server.js";

export default inngest.createFunction(
    {
        id: "hello-world",
        triggers: [
            { event: "demo/event.sent" },
            cron("*/2 * * * *")
        ]
    },
    async ({ event, step }) => {
        return {
            message: `Making a change Hello ${event.name}!`,
        };
    }
);