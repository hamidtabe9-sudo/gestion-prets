<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Material\StoreMaterialRequest;
use App\Http\Requests\Material\UpdateMaterialRequest;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class MaterialController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Material::with('category');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('serial_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $materials = $query->latest()->paginate(15);

        return response()->json([
            'data' => MaterialResource::collection($materials),
            'meta' => [
                'total'        => $materials->total(),
                'per_page'     => $materials->perPage(),
                'current_page' => $materials->currentPage(),
                'last_page'    => $materials->lastPage(),
            ],
        ], Response::HTTP_OK);
    }

    public function store(StoreMaterialRequest $request): JsonResponse
    {
        $material = Material::create($request->validated());
        $material->load('category');

        return response()->json([
            'message' => 'Matériel créé avec succès.',
            'data'    => new MaterialResource($material),
        ], Response::HTTP_CREATED);
    }

    public function show(Material $material): JsonResponse
    {
        $material->load('category');

        return response()->json([
            'data' => new MaterialResource($material),
        ], Response::HTTP_OK);
    }

    public function update(UpdateMaterialRequest $request, Material $material): JsonResponse
    {
        $material->update($request->validated());
        $material->load('category');

        return response()->json([
            'message' => 'Matériel mis à jour.',
            'data'    => new MaterialResource($material->fresh(['category'])),
        ], Response::HTTP_OK);
    }

    public function destroy(Material $material): JsonResponse
    {
        if ($material->loans()->where('status', 'ongoing')->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer un matériel avec des emprunts en cours.',
            ], Response::HTTP_CONFLICT);
        }

        $material->delete();

        return response()->json([
            'message' => 'Matériel supprimé.',
        ], Response::HTTP_OK);
    }
}