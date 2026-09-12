<?php

use App\Features\PlacementTest\Admin\Controllers\PlacementQuestionController;
use App\Features\PlacementTest\Admin\Controllers\PlacementTestController;
use Illuminate\Support\Facades\Route;

Route::get('placement-tests', [PlacementTestController::class, 'index']);
Route::post('placement-tests', [PlacementTestController::class, 'store']);
Route::get('placement-tests/{placementTest}', [PlacementTestController::class, 'show']);
Route::put('placement-tests/{placementTest}', [PlacementTestController::class, 'update']);
Route::delete('placement-tests/{placementTest}', [PlacementTestController::class, 'destroy']);

Route::post('placement-tests/{placementTest}/questions', [PlacementQuestionController::class, 'store']);
Route::put('placement-tests/{placementTest}/questions/{question}', [PlacementQuestionController::class, 'update']);
Route::delete('placement-tests/{placementTest}/questions/{question}', [PlacementQuestionController::class, 'destroy']);
