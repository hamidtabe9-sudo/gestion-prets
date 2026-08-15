<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\StoreUserRequest;
use App\Http\Requests\Auth\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::latest()->paginate(15);

        return response()->json([
            'data' => UserResource::collection($users),
            'meta' => [
                'total'        => $users->total(),
                'per_page'     => $users->perPage(),
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
            ],
        ], Response::HTTP_OK);
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json([
            'message' => 'Utilisateur créé avec succès.',
            'data'    => new UserResource($user),
        ], Response::HTTP_CREATED);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json([
            'data' => new UserResource($user),
        ], Response::HTTP_OK);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $user->update($request->validated());

        return response()->json([
            'message' => 'Utilisateur mis à jour.',
            'data'    => new UserResource($user->fresh()),
        ], Response::HTTP_OK);
    }

    public function destroy(User $user): JsonResponse
    {
        if ($user->loans()->where('status', 'ongoing')->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer un utilisateur avec des emprunts en cours.',
            ], Response::HTTP_CONFLICT);
        }

        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé.',
        ], Response::HTTP_OK);
    }

    public function toggleStatus(User $user): JsonResponse
    {
        $user->update([
            'status' => $user->status === 'active' ? 'inactive' : 'active',
        ]);

        return response()->json([
            'message' => 'Statut mis à jour.',
            'data'    => new UserResource($user->fresh()),
        ], Response::HTTP_OK);
    }
}