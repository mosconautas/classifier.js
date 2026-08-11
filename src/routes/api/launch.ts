import { FirestoreClient, FirestoreRepository } from "@mosconautas/firestore";
import {
    CreateController,
    DeleteByIdController,
    FindByIdController,
    FindController,
    FindOneController,
    IRouter,
    PageViewModel,
    PaginateController,
    UpdateController,
} from "@mosconautas/mvc";
import { SnakeCaseConverter } from "@mosconautas/text";
import { FirestoreLaunchMapper, LaunchDataTransferObject, LaunchViewModel } from "../../data";
import { Launch } from "../../entities";

export default async (router: IRouter) => {
    const launchMapper = new FirestoreLaunchMapper(SnakeCaseConverter.instance);
    const launchViewModel = new LaunchViewModel();
    const launchDataTransferObject = new LaunchDataTransferObject();

    const collection = FirestoreClient.instance.collection<FirestoreLaunchMapper.Schema>("launchs");
    const repository = new FirestoreRepository<Launch, FirestoreLaunchMapper.Schema>(launchMapper, collection);

    router.get("/launch", new FindOneController(launchViewModel, repository));
    router.get("/launchs", new FindController(launchViewModel, repository));
    router.get("/launchs/paginate", new PaginateController(PageViewModel.of(launchViewModel), repository));
    router.get("/launchs/:id", new FindByIdController(launchViewModel, repository));
    router.put("/launchs/:id", new UpdateController(launchViewModel, launchDataTransferObject, repository));
    router.post("/launch", new CreateController(launchViewModel, launchDataTransferObject, repository));
    router.delete("/launchs/:id", new DeleteByIdController(repository));
};
