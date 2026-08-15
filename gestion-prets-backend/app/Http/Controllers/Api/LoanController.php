<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Loan\StoreLoanRequest;
use App\Http\Resources\LoanResource;
use App\Models\Loan;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class LoanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Loan::with(['user', 'material.category']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->user()->isEmployee()) {
            $query->where('user_id', $request->user()->id);
        }

        $loans = $query->latest()->paginate(15);

        return response()->json([
            'data' => LoanResource::collection($loans),
            'meta' => [
                'total'        => $loans->total(),
                'per_page'     => $loans->perPage(),
                'current_page' => $loans->currentPage(),
                'last_page'    => $loans->lastPage(),
            ],
        ], Response::HTTP_OK);
    }

    public function store(StoreLoanRequest $request): JsonResponse
    {
        $material = Material::findOrFail($request->material_id);

        if (!$material->isBorrowable()) {
            $reason = match ($material->status) {
                'maintenance'    => 'Ce matériel est en maintenance.',
                'out_of_service' => 'Ce matériel est hors service.',
                default          => 'Ce matériel n\'est plus disponible en stock.',
            };

            return response()->json(['message' => $reason], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $loan = DB::transaction(function () use ($request, $material) {
            $loan = Loan::create([
                'user_id'              => $request->user_id ?? auth()->id(),
                'material_id'          => $material->id,
                'loan_date'            => $request->loan_date,
                'expected_return_date' => $request->expected_return_date,
                'status'               => 'ongoing',
            ]);

            $material->decrementStock();

            return $loan;
        });

        $loan->load(['user', 'material.category']);

        return response()->json([
            'message' => 'Emprunt créé avec succès.',
            'data'    => new LoanResource($loan),
        ], Response::HTTP_CREATED);
    }

    public function show(Loan $loan): JsonResponse
    {
        $loan->load(['user', 'material.category']);

        return response()->json([
            'data' => new LoanResource($loan),
        ], Response::HTTP_OK);
    }

    public function returnLoan(Loan $loan): JsonResponse
    {
        if ($loan->isReturned()) {
            return response()->json([
                'message' => 'Cet emprunt a déjà été retourné.',
            ], Response::HTTP_CONFLICT);
        }

        DB::transaction(function () use ($loan) {
            $loan->markAsReturned();
            $loan->material->incrementStock();
        });

        $loan->load(['user', 'material.category']);

        return response()->json([
            'message' => 'Matériel retourné avec succès.',
            'data'    => new LoanResource($loan),
        ], Response::HTTP_OK);
    }
}