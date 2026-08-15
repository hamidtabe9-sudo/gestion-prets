<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::withCount('materials')->latest()->paginate(15);

        return response()->json([
            'data' => CategoryResource::collection($categories),
            'meta' => [
                'total'        => $categories->total(),
                'per_page'     => $categories->perPage(),
                'current_page' => $categories->currentPage(),
                'last_page'    => $categories->lastPage(),
            ],
        ], Response::HTTP_OK);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json([
            'message' => 'Catégorie créée avec succès.',
            'data'    => new CategoryResource($category),
        ], Response::HTTP_CREATED);
    }

    public function show(Category $category): JsonResponse
    {
        $category->loadCount('materials');

        return response()->json([
            'data' => new CategoryResource($category),
        ], Response::HTTP_OK);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json([
            'message' => 'Catégorie mise à jour.',
            'data'    => new CategoryResource($category->fresh()),
        ], Response::HTTP_OK);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->materials()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer une catégorie contenant des matériels.',
            ], Response::HTTP_CONFLICT);
        }

        $category->delete();

        return response()->json([
            'message' => 'Catégorie supprimée.',
        ], Response::HTTP_OK);
    }
}