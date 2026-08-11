import { FirestoreClient, FirestoreRepository } from "@mosconautas/firestore";
import {
    CreateController,
    DeleteByIdController,
    FindByIdController,
    FindController,
    FindOneController,
    type IRouter,
    PageViewModel,
    PaginateController,
    UpdateController,
} from "@mosconautas/mvc";
import { SnakeCaseConverter } from "@mosconautas/text";
import { CategoryDataTransferObject, CategoryViewModel, FirestoreCategoryMapper } from "../../data";
import type { Category } from "../../entities";

export default async (router: IRouter) => {
    const categoryMapper = new FirestoreCategoryMapper(SnakeCaseConverter.instance);
    const categoryViewModel = new CategoryViewModel();
    const categoryDataTransferObject = new CategoryDataTransferObject();

    const collection = FirestoreClient.instance.collection<FirestoreCategoryMapper.Schema>("categories");
    const repository = new FirestoreRepository<Category, FirestoreCategoryMapper.Schema>(categoryMapper, collection);

    router.get("/category", new FindOneController(categoryViewModel, repository));
    router.get("/categories", new FindController(categoryViewModel, repository));
    router.get("/categories/paginate", new PaginateController(PageViewModel.of(categoryViewModel), repository));
    router.get("/categories/:id", new FindByIdController(categoryViewModel, repository));
    router.put("/categories/:id", new UpdateController(categoryViewModel, categoryDataTransferObject, repository));
    router.post("/category", new CreateController(categoryViewModel, categoryDataTransferObject, repository));
    router.delete("/categories/:id", new DeleteByIdController(repository));
};
