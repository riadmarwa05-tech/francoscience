<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePlanRequest;
use App\Http\Requests\Admin\UpdatePlanRequest;
use App\Models\SubscriptionPlan;
use Illuminate\Http\JsonResponse;

class SubscriptionPlanController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(SubscriptionPlan::orderBy('created_at', 'desc')->get());
    }

    public function store(StorePlanRequest $request): JsonResponse
    {
        $data = $request->validated();

        $plan = SubscriptionPlan::create([
            ...$data,
            'currency_code' => $data['currency_code'] ?? 'MAD',
            'is_active' => true,
        ]);

        return response()->json($plan, 201);
    }

    public function update(UpdatePlanRequest $request, SubscriptionPlan $id): JsonResponse
    {
        $id->update($request->validated());

        return response()->json($id);
    }

    public function destroy(SubscriptionPlan $id): JsonResponse
    {
        $id->delete();

        return response()->json(['message' => 'Offre supprimée']);
    }
}
