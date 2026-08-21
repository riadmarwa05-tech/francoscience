<?php

use App\Features\PlacementTest\Public\Controllers\PlacementTestController;
use App\Features\PlacementTest\Public\Controllers\PlacementResultController;
use Illuminate\Support\Facades\Route;

Route::get('grade-levels', [PlacementTestController::class, 'gradeLevels']);
Route::get('placement/{gradeLevel}', [PlacementTestController::class, 'placement']);
Route::post('placement/{gradeLevel}/evaluate', [PlacementResultController::class, 'evaluate'])
    ->middleware('throttle:20,1');