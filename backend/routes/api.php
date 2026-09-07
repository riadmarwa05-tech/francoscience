<?php

use App\Http\Controllers\Api\Admin\AudioAssetController;
use App\Http\Controllers\Api\Admin\EnrollmentController;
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
use App\Http\Controllers\Api\Admin\SubscriptionPlanController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\Parent\ParentDashboardController;
use App\Http\Controllers\Api\Student\StudentLoginController;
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
    require __DIR__.'/../app/Features/PlacementTest/Routes/parent.php'; // activation, parent, student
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

        // ── Parent dashboard (authenticated parent) ──
        Route::middleware('role:parent')->prefix('parent')->group(function () {
            Route::get('dashboard', [ParentDashboardController::class, 'index']);
            Route::post('offer/choose', [ParentDashboardController::class, 'chooseOffer']);
        });

        // ── Student login via code ──────────────────────────────────
        Route::prefix('student')->group(function () {
            Route::post('login', [StudentLoginController::class, 'login']);
            Route::middleware('auth:sanctum')->group(function () {
                Route::get('learning', [StudentLoginController::class, 'learningContent']);
            });
        });

        // ── Back-office (admin roles only) ──
        Route::middleware('role:admin,super_admin')->prefix('admin')->group(function () {
            Route::get('users', [UserController::class, 'index']);
            Route::post('users', [UserController::class, 'store']);
            Route::get('users/{user}', [UserController::class, 'show']);

            Route::get('prospects', [ProspectController::class, 'index']);
            Route::delete('prospects/{id}', [ProspectController::class, 'destroy']);
            Route::post('prospects/{id}/confirm-call', [ProspectController::class, 'confirmCall']);
            Route::post('prospects/{id}/send-invitation', [ProspectController::class, 'sendInvitation']);
            Route::get('prospects/pending-payments', [ProspectController::class, 'pendingPayments']);
            Route::post('prospects/{id}/verify-payment', [ProspectController::class, 'verifyPayment']);
            Route::get('prospects/{id}', [ProspectController::class, 'show']);
            Route::put('prospects/{user}', [ProspectController::class, 'update']);
            Route::get('prospects/{id}/attempts', [ProspectController::class, 'attempts']);
            Route::get('prospects/{id}/invitations', [ProspectController::class, 'invitations']);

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
            Route::delete('quizzes/{quiz}/questions/{question}', [LessonQuizController::class, 'destroyQuestion']);

            Route::post('audio', [AudioAssetController::class, 'store']);
            Route::delete('audio/{asset}', [AudioAssetController::class, 'destroy']);

            // Placement Test routes (new feature structure)
            require __DIR__.'/../app/Features/PlacementTest/Routes/admin.php';

            Route::get('invitations', [InvitationController::class, 'index']);
            Route::post('invitations', [InvitationController::class, 'store']);
            
            Route::apiResource('invitation-templates', InvitationTemplateController::class);

            Route::get('subscription-plans', [SubscriptionPlanController::class, 'index']);
            Route::post('subscription-plans', [SubscriptionPlanController::class, 'store']);
            Route::put('subscription-plans/{id}', [SubscriptionPlanController::class, 'update']);
            Route::delete('subscription-plans/{id}', [SubscriptionPlanController::class, 'destroy']);
        });
    });
});
