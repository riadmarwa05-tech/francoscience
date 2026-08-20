<?php

use App\Http\Controllers\Api\Admin\AssessmentController;
use App\Http\Controllers\Api\Admin\AudioAssetController;
use App\Http\Controllers\Api\Admin\EnrollmentController;
use App\Http\Controllers\Api\Admin\GradeLevelController;
use App\Http\Controllers\Api\Admin\InvitationController;
use App\Http\Controllers\Api\Admin\LearningItemController;
use App\Http\Controllers\Api\Admin\LessonController;
use App\Http\Controllers\Api\Admin\LessonQuizController;
use App\Http\Controllers\Api\Admin\ProgramController;
use App\Http\Controllers\Api\Admin\ProgramWeekController;
use App\Http\Controllers\Api\Admin\ProspectController;
use App\Http\Controllers\Api\Admin\SubjectController;
use App\Http\Controllers\Api\Admin\SubscriptionPlanController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VisitorAssessmentController;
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
    Route::get('grade-levels', [VisitorAssessmentController::class, 'gradeLevels']);
    Route::get('placement/{gradeLevel}', [VisitorAssessmentController::class, 'placement']);
    Route::post('placement/{gradeLevel}/evaluate', [VisitorAssessmentController::class, 'evaluate'])
        ->middleware('throttle:20,1');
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
            Route::get('users', [UserController::class, 'index']);
            Route::post('users', [UserController::class, 'store']);
            Route::get('users/{user}', [UserController::class, 'show']);

            Route::get('prospects', [ProspectController::class, 'index']);
            Route::put('prospects/{user}', [ProspectController::class, 'update']);
            Route::get('prospects/{user}/attempts', [ProspectController::class, 'attempts']);

            Route::get('enrollments', [EnrollmentController::class, 'index']);

            Route::get('grade-levels', [GradeLevelController::class, 'index']);
            Route::post('grade-levels', [GradeLevelController::class, 'store']);
            Route::get('subjects', [SubjectController::class, 'index']);
            Route::post('subjects', [SubjectController::class, 'store']);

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
            Route::delete('quizzes/questions/{question}', [LessonQuizController::class, 'destroyQuestion']);

            Route::post('audio', [AudioAssetController::class, 'store']);
            Route::delete('audio/{asset}', [AudioAssetController::class, 'destroy']);

            Route::get('assessments', [AssessmentController::class, 'index']);
            Route::post('assessments', [AssessmentController::class, 'store']);
            Route::get('assessments/{assessment}', [AssessmentController::class, 'show']);
            Route::post('assessments/{assessment}/questions', [AssessmentController::class, 'storeQuestion']);
            Route::put('assessments/{assessment}/questions/{question}', [AssessmentController::class, 'updateQuestion']);
            Route::delete('assessments/questions/{question}', [AssessmentController::class, 'destroyQuestion']);
            Route::delete('assessments/{assessment}', [AssessmentController::class, 'destroy']);
            Route::post('invitations', [InvitationController::class, 'store']);

            Route::get('subscription-plans', [SubscriptionPlanController::class, 'index']);
            Route::post('subscription-plans', [SubscriptionPlanController::class, 'store']);
            Route::put('subscription-plans/{id}', [SubscriptionPlanController::class, 'update']);
            Route::delete('subscription-plans/{id}', [SubscriptionPlanController::class, 'destroy']);
        });
    });
});
