import { FirestoreClient } from "@mosconautas/firestore";
import { NodeFiseSystem } from "@mosconautas/io";
import { ConsoleLogger } from "@mosconautas/logger";
import { ExpressLoader, ExpressRouter, HandlerErrorController, NotFoundController } from "@mosconautas/mvc";
import cors from "cors";
import express from "express";

const app = express();

new ExpressLoader(NodeFiseSystem.instance, app, {
    setup: async (app) => {
        app.use(cors());
        app.use(express.json());

        await FirestoreClient.instance.initialize({
            projectId: "toaqui-generico",
        });
    },
    middlewares: (controller) => {
        return new HandlerErrorController(controller, new ConsoleLogger(process.stdout));
    },
})
    .load(`${__dirname}/routes`)
    .then(() => {
        const controller = ExpressRouter.adapt(
            new HandlerErrorController(new NotFoundController(), new ConsoleLogger(process.stdout))
        );

        app.all("*", controller);
    })
    .then(() => {
        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });
    });
