<?php

use App\Http\Controllers\Api\Auth\ActivationController;
use Illuminate\Support\Facades\Route;

// ── Public activation flow (no auth) ─────────────────────────────────────
Route::get('activation/check/{token}', [ActivationController::class, 'checkToken'])
    ->middleware('throttle:10,1');
Route::post('activation', [ActivationController::class, 'activate'])
    ->middleware('throttle:10,1');
