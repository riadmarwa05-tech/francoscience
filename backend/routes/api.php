<?php

use App\Http\Controllers\Api\Admin\AudioAssetController;
use App\Http\Controllers\Api\Admin\CatalogController;
use App\Http\Controllers\Api\Admin\GradeLevelController;
use App\Http\Controllers\Api\Admin\InvitationController;
use App\Http\Controllers\Api\Admin\InvitationTemplateController;
use App\Http\Controllers\Api\Admin\LearningItemController;
use App\Http\Controllers\Api\Admin\LessonController;
use App\Http\Controllers\Api\Admin\LessonQuizController;
use App\Http\Controllers\Api\Admin\ProgramController;
use App\Http\Controllers\Api\Admin\ProgramWeekController;
use App\Http\Controllers\Api\Admin\ProspectController;
use App\Http\Controllers\Api\Admin\SubjectController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Public funnel, authentication and admin back-office.
*/

// ── Public acquisition funnel (no auth) ────────────────────────────────
Route::prefix('public')->group(function () {
    require __DIR__.'/../app/Features/PlacementTest/Routes/public.php';
    require __DIR__.'/../app/Features/PlacementTest/Routes/parent.php'; // activation
});

// ── Versioned API ──────────────────────────────────────────────────────
Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', fn (Request $request) => $request->user());

        // ── Back-office (admin roles only) ──
        Route::middleware('role:admin,super_admin')->prefix('admin')->group(function () {

            Route::get('prospects', [ProspectController::class, 'index']);
            Route::delete('prospects/{id}', [ProspectController::class, 'destroy']);
            Route::post('prospects/{id}/calls', [ProspectController::class, 'startCall']);
            Route::post('prospects/{id}/calls/{callId}/stop', [ProspectController::class, 'stopCall']);
            Route::post('prospects/{id}/reactivate', [ProspectController::class, 'reactivate']);
            Route::post('prospects/{id}/calls/{callId}/complete', [ProspectController::class, 'completeCall']);
            Route::delete('prospects/{id}/calls/{callId}', [ProspectController::class, 'cancelCall']);
            Route::get('prospects/{id}', [ProspectController::class, 'show']);
            Route::get('prospects/{id}/attempts', [ProspectController::class, 'attempts']);
            Route::get('prospects/{id}/invitations', [ProspectController::class, 'invitations']);

            Route::get('catalog', [CatalogController::class, 'index']);
            Route::get('grade-levels', [GradeLevelController::class, 'index']);
            Route::post('grade-levels', [GradeLevelController::class, 'store']);
            Route::delete('grade-levels/{gradeLevel}', [GradeLevelController::class, 'destroy']);
            Route::get('subjects', [SubjectController::class, 'index']);
            Route::post('subjects', [SubjectController::class, 'store']);
            Route::delete('subjects/{subject}', [SubjectController::class, 'destroy']);
            Route::post('audio', [AudioAssetController::class, 'store']);

            Route::apiResource('programs', ProgramController::class);
            Route::post('programs/{program}/weeks', [ProgramWeekController::class, 'store']);
            Route::put('programs/{program}/weeks/{week}', [ProgramWeekController::class, 'update']);
            Route::delete('programs/{program}/weeks/{week}', [ProgramWeekController::class, 'destroy']);

            Route::post('programs/{program}/weeks/{week}/lessons', [LessonController::class, 'store']);
            Route::put('programs/{program}/weeks/{week}/lessons/{lesson}', [LessonController::class, 'update']);
            Route::delete('programs/{program}/weeks/{week}/lessons/{lesson}', [LessonController::class, 'destroy']);

            Route::post('programs/{program}/weeks/{week}/lessons/{lesson}/learning-items', [LearningItemController::class, 'store']);
            Route::put('programs/{program}/weeks/{week}/lessons/{lesson}/learning-items/{item}', [LearningItemController::class, 'update']);
            Route::delete('programs/{program}/weeks/{week}/lessons/{lesson}/learning-items/{item}', [LearningItemController::class, 'destroy']);

            Route::post('programs/{program}/weeks/{week}/lessons/{lesson}/quizzes', [LessonQuizController::class, 'store']);
            Route::put('programs/{program}/weeks/{week}/lessons/{lesson}/quizzes/{quiz}', [LessonQuizController::class, 'update']);
            Route::delete('programs/{program}/weeks/{week}/lessons/{lesson}/quizzes/{quiz}', [LessonQuizController::class, 'destroy']);
            Route::post('quizzes/{quiz}/questions', [LessonQuizController::class, 'storeQuestion']);
            Route::put('quizzes/{quiz}/questions/{question}', [LessonQuizController::class, 'updateQuestion']);
            Route::delete('quizzes/{quiz}/questions/{question}', [LessonQuizController::class, 'destroyQuestion']);

            // Placement Test routes (new feature structure)
            require __DIR__.'/../app/Features/PlacementTest/Routes/admin.php';

            Route::get('invitations', [InvitationController::class, 'index']);
            Route::post('invitations', [InvitationController::class, 'store']);

            Route::apiResource('invitation-templates', InvitationTemplateController::class);

        });
    });
});
