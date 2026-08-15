<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Loan;
use App\Models\Material;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = [
            'users' => [
                'total'     => User::count(),
                'active'    => User::where('status', 'active')->count(),
                'inactive'  => User::where('status', 'inactive')->count(),
                'admins'    => User::where('role', 'admin')->count(),
                'employees' => User::where('role', 'employee')->count(),
            ],
            'categories' => [
                'total' => Category::count(),
            ],
            'materials' => [
                'total'          => Material::count(),
                'available'      => Material::where('status', 'available')->count(),
                'maintenance'    => Material::where('status', 'maintenance')->count(),
                'out_of_service' => Material::where('status', 'out_of_service')->count(),
                'in_stock'       => Material::where('available_quantity', '>', 0)->count(),
                'out_of_stock'   => Material::where('available_quantity', 0)->count(),
            ],
            'loans' => [
                'total'    => Loan::count(),
                'ongoing'  => Loan::where('status', 'ongoing')->count(),
                'returned' => Loan::where('status', 'returned')->count(),
            ],
        ];

        return response()->json([
            'data' => $stats,
        ], Response::HTTP_OK);
    }
}