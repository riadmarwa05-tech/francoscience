<?php

use App\Http\Controllers\Api\Auth\ActivationController;
use App\Http\Controllers\Api\Parent\ParentDashboardController;
use App\Http\Controllers\Api\Student\StudentLoginController;
use Illuminate\Support\Facades\Route;

// ── Public activation flow (no auth) ─────────────────────────────────────
Route::prefix('public')->group(function () {
    Route::get('activation/check/{token}', [ActivationController::class, 'checkToken']);
    Route::post('activation', [ActivationController::class, 'activate']);
});

// ── Authenticated Parent routes ──────────────────────────────────────────
Route::middleware('auth:sanctum')->prefix('parent')->group(function () {
    Route::get('dashboard', [ParentDashboardController::class, 'index']);
    Route::post('offer/choose', [ParentDashboardController::class, 'chooseOffer']);
    Route::get('student-code', [ParentDashboardController::class, 'getStudentCode']);
    Route::post('student-code/regenerate', [ParentDashboardController::class, 'regenerateStudentCode']);
});

// ── Student login via code ───────────────────────────────────────────────
Route::prefix('student')->group(function () {
    Route::post('login', [StudentLoginController::class, 'login']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('learning', [StudentLoginController::class, 'learningContent']);
    });
});
