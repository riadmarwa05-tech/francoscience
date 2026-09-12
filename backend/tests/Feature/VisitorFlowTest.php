<?php

use App\Enums\RoleCode;
use App\Enums\UserStatus;
use App\Models\Assessment;
use App\Models\AssessmentOption;
use App\Models\AssessmentQuestion;
use App\Models\GradeLevel;
use App\Models\ParentProfile;
use App\Models\Role;
use App\Models\Subject;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\getJson;
use function Pest\Laravel\postJson;

beforeEach(function () {
    Role::firstOrCreate(['code' => RoleCode::Parent->value], ['name' => 'Parent']);
    Role::firstOrCreate(['code' => RoleCode::Admin->value], ['name' => 'Admin']);

    $this->gradeLevel = GradeLevel::create([
        'code' => '1AC',
        'name_ar' => 'الأولى إعدادي',
        'name_fr' => '1ère année collège',
        'sort_order' => 10,
    ]);

    $this->subject = Subject::create([
        'code' => 'MATH',
        'name_ar' => 'الرياضيات',
        'name_fr' => 'Mathématiques',
        'sort_order' => 10,
    ]);
});

function makePlacementAssessment(GradeLevel $gradeLevel, Subject $subject): Assessment
{
    $assessment = Assessment::create([
        'title_fr' => 'Test de positionnement — Mathématiques',
        'title_ar' => 'اختبار تحديد المستوى — الرياضيات',
        'assessment_type' => 'placement',
        'grade_level_id' => $gradeLevel->id,
        'subject_id' => $subject->id,
        'is_published' => true,
    ]);

    $question = AssessmentQuestion::create([
        'assessment_id' => $assessment->id,
        'question_type' => 'single_choice',
        'prompt_fr' => 'Q1',
        'points' => 1,
        'display_order' => 1,
    ]);

    AssessmentOption::create(['question_id' => $question->id, 'option_text_fr' => 'Correct', 'is_correct' => true, 'display_order' => 1]);
    AssessmentOption::create(['question_id' => $question->id, 'option_text_fr' => 'Faux', 'is_correct' => false, 'display_order' => 2]);

    return $assessment->load('questions.options');
}

function placementResultToken(GradeLevel $gradeLevel, Assessment $assessment): string
{
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);
    $placementToken = getJson("/api/public/placement/{$gradeLevel->id}")
        ->assertOk()
        ->json('data.placement_token');

    return postJson("/api/public/placement/{$gradeLevel->id}/evaluate", [
        'placement_token' => $placementToken,
        'results' => [[
            'assessment_id' => $assessment->id,
            'answers' => [$question->id => $correctOption->id],
        ]],
    ])->assertOk()->json('data.placement_result_token');
}

it('lists the active grade levels for the placement test', function () {
    getJson('/api/public/grade-levels')
        ->assertOk()
        ->assertJsonPath('data.0.id', $this->gradeLevel->id)
        ->assertJsonPath('data.0.code', '1AC');
});

it('exposes the placement test for a level without the answer key', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();

    $response = getJson("/api/public/placement/{$this->gradeLevel->id}");

    $response->assertOk()
        ->assertJsonPath('data.grade_level.code', '1AC')
        ->assertJsonPath('data.assessments.0.assessment_id', $assessment->id)
        ->assertJsonPath('data.assessments.0.questions.0.id', $question->id)
        ->assertJsonMissingPath('data.assessments.0.questions.0.options.0.is_correct');
});

it('evaluates per subject without persisting anything', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);
    $placementToken = getJson("/api/public/placement/{$this->gradeLevel->id}")
        ->json('data.placement_token');

    postJson("/api/public/placement/{$this->gradeLevel->id}/evaluate", [
        'placement_token' => $placementToken,
        'results' => [
            [
                'assessment_id' => $assessment->id,
                'answers' => [$question->id => $correctOption->id],
            ],
        ],
    ])->assertOk()
        ->assertJsonPath('data.results.0.score_percent', 100)
        ->assertJsonPath('data.results.0.result_level', 'level_3');
});

it('rejects an evaluation that is not tied to a server-issued attempt', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $question = $assessment->questions->first();
    $correctOption = $question->options->firstWhere('is_correct', true);

    postJson("/api/public/placement/{$this->gradeLevel->id}/evaluate", [
        'results' => [[
            'assessment_id' => $assessment->id,
            'answers' => [$question->id => $correctOption->id],
        ]],
    ])->assertUnprocessable();
});

it('lets a visitor register and records one graded attempt per subject', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    $response = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('user.status', UserStatus::Pending->value);

    $this->assertDatabaseHas('users', [
        'email' => 'karim@example.com',
        'status' => UserStatus::Pending->value,
    ]);

    $this->assertDatabaseHas('assessment_attempts', [
        'assessment_id' => $assessment->id,
        'score_percent' => 100,
    ]);
});

it('accepts a placement result only once during registration', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    $payload = [
        'first_name' => 'Karim',
        'email' => 'karim@example.com',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ];

    postJson('/api/v1/register', $payload)->assertCreated();

    postJson('/api/v1/register', [
        ...$payload,
        'email' => 'sara@example.com',
        'student_first_name' => 'Sara',
    ])->assertUnprocessable();
});

it('shows the prospect in the admin CRM with its attempt', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ])->assertStatus(201);

    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/prospects')
        ->assertOk()
        ->assertJsonPath('data.0.parent_name', 'Karim Benali')
        ->assertJsonPath('data.0.status', 'to_contact')
        ->assertJsonPath('data.0.score_percent', 100);
});

it('moves a prospect through the call and invitation workflow', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    $registered = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'email' => 'karim@example.com',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ])->assertCreated();

    $parentId = $registered->json('user.parent_profile.id');
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls")
        ->assertCreated()
        ->assertJsonPath('data.parent_profile_id', $parentId);

    $callId = $this->app['db']->table('prospect_calls')->where('parent_profile_id', $parentId)->value('id');

    $stopResponse = actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls/{$callId}/stop")
        ->assertOk();

    expect($stopResponse->json('data.duration_seconds'))
        ->toBeInt()
        ->toBeGreaterThanOrEqual(0);

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls/{$callId}/complete", [
            'outcome' => 'interested',
            'notes' => 'Parent joint et intéressé.',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Invitation envoyée avec succès.')
        ->assertJsonPath('data.status', 'invited');

    actingAs($admin, 'sanctum')
        ->getJson("/api/v1/admin/prospects/{$parentId}/attempts")
        ->assertOk()
        ->assertJsonCount(1, 'data.calls')
        ->assertJsonPath('data.calls.0.outcome', 'interested');

    $this->assertDatabaseHas('parent_profiles', [
        'id' => $parentId,
        'status' => 'invited',
    ]);
    $this->assertDatabaseHas('prospect_calls', [
        'id' => $callId,
        'outcome' => 'interested',
        'notes' => 'Parent joint et intéressé.',
    ]);

    $parent = ParentProfile::findOrFail($parentId);
    $this->assertDatabaseHas('account_invitations', [
        'user_id' => $parent->user_id,
        'status' => 'sent',
    ]);
});

it('rejects a non-admin on the CRM', function () {
    $parent = User::factory()->create(['status' => UserStatus::Pending->value]);
    $parent->roles()->attach(Role::where('code', RoleCode::Parent->value)->first()->id);

    actingAs($parent, 'sanctum')
        ->getJson('/api/v1/admin/prospects')
        ->assertForbidden();
});

it('keeps an unclear call to contact and schedules a callback when requested', function () {
    $registered = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'email' => 'karim@example.com',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => placementResultToken($this->gradeLevel, makePlacementAssessment($this->gradeLevel, $this->subject)),
    ])->assertCreated();

    $parentId = $registered->json('user.parent_profile.id');
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    $callId = actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls")
        ->assertCreated()
        ->json('data.id');

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls/{$callId}/complete", [
            'outcome' => 'unclear',
            'direction' => 'inbound',
            'notes' => 'Le parent doit confirmer sa décision.',
        ])
        ->assertOk()
        ->assertJsonPath('data.status', 'to_contact');

    expect(ParentProfile::findOrFail($parentId)->calls()->first()->direction)->toBe('inbound');

    $callbackCallId = actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls")
        ->assertCreated()
        ->json('data.id');

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/prospects/{$parentId}/calls/{$callbackCallId}/complete", [
            'outcome' => 'callback_requested',
            'next_call_at' => now()->addDay()->toISOString(),
        ])
        ->assertOk()
        ->assertJsonPath('data.status', 'callback_scheduled');
});

it('deletes a prospect permanently when the parent is not interested', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    $registered = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'email' => 'karim@example.com',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ])->assertCreated();

    $parentId = $registered->json('user.parent_profile.id');
    $userId = $registered->json('user.id');
    $studentId = ParentProfile::findOrFail($parentId)->students()->value('id');

    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->deleteJson("/api/v1/admin/prospects/{$parentId}")
        ->assertOk();

    $this->assertDatabaseMissing('parent_profiles', ['id' => $parentId]);
    $this->assertDatabaseMissing('users', ['id' => $userId]);
    $this->assertDatabaseMissing('student_profiles', ['id' => $studentId]);
});

it('lets the admin author a placement test for a level and subject', function () {
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    $create = actingAs($admin, 'sanctum')
        ->postJson('/api/v1/admin/placement-tests', [
            'grade_level_id' => $this->gradeLevel->id,
            'subject_id' => $this->subject->id,
        ])
        ->assertStatus(201);

    $assessmentId = $create->json('test.id');

    actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/placement-tests/{$assessmentId}/questions", [
            'question_type' => 'true_false',
            'prompt_fr' => 'Une unité est une référence de mesure.',
            'is_true' => true,
            'points' => 1,
        ])
        ->assertStatus(201)
        ->assertJsonCount(2, 'question.options')
        ->assertJsonPath('question.options.0.option_text_fr', 'Vrai')
        ->assertJsonPath('question.options.0.is_correct', true);
});

it('does not allow a placement question to be changed through another test URL', function () {
    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    $firstTest = makePlacementAssessment($this->gradeLevel, $this->subject);
    $otherSubject = Subject::create([
        'code' => 'PC',
        'name_ar' => 'فيزياء',
        'name_fr' => 'Physique',
        'sort_order' => 20,
    ]);
    $secondTest = makePlacementAssessment($this->gradeLevel, $otherSubject);

    actingAs($admin, 'sanctum')
        ->putJson("/api/v1/admin/placement-tests/{$firstTest->id}/questions/{$secondTest->questions->first()->id}", [
            'prompt_fr' => 'Question qui ne doit pas être modifiée',
        ])
        ->assertNotFound();
});

it('exposes the full attempt detail of a prospect per subject', function () {
    $assessment = makePlacementAssessment($this->gradeLevel, $this->subject);
    $placementResultToken = placementResultToken($this->gradeLevel, $assessment);

    $registered = postJson('/api/v1/register', [
        'first_name' => 'Karim',
        'last_name' => 'Benali',
        'email' => 'karim@example.com',
        'phone' => '0660000000',
        'password' => 'Secret1234',
        'password_confirmation' => 'Secret1234',
        'student_first_name' => 'Yassine',
        'student_last_name' => 'Benali',
        'grade_level_id' => $this->gradeLevel->id,
        'placement_result_token' => $placementResultToken,
    ])->assertStatus(201);

    $parentId = $registered->json('user.parent_profile.id');

    $admin = User::factory()->create(['status' => UserStatus::Active->value]);
    $admin->roles()->attach(Role::where('code', RoleCode::Admin->value)->first()->id);

    actingAs($admin, 'sanctum')
        ->getJson("/api/v1/admin/prospects/{$parentId}/attempts")
        ->assertOk()
        ->assertJsonPath('data.parent_name', 'Karim Benali')
        ->assertJsonPath('data.student_name', 'Yassine Benali')
        ->assertJsonPath('data.attempts.0.subject.code', 'MATH')
        ->assertJsonPath('data.attempts.0.score_percent', 100)
        ->assertJsonPath('data.attempts.0.questions.0.prompt_fr', 'Q1')
        ->assertJsonPath('data.attempts.0.questions.0.is_correct', true)
        ->assertJsonPath('data.attempts.0.questions.0.options.0.option_text_fr', 'Correct');
});
