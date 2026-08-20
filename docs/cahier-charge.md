# FrancoScience — Cahier des charges / PRD

> IMPORTANT :
> Ce document constitue la source de vérité fonctionnelle du projet.
> Toute implémentation doit respecter les exigences, règles métier,
> contraintes et fonctionnalités définies ici.
>
> Stack V1 :
> - Backend : Laravel API
> - Frontend : Next.js
> - Database : MySQL
> - PWA : oui
> - Native mobile : hors périmètre V1
> - Online payment : hors périmètre V1
> - Trial period : hors périmètre V1
>
> Règle importante :
> Ne pas inventer de fonctionnalités métier qui ne sont pas définies
> dans ce document. Si une décision fonctionnelle manque, la signaler
> avant de l'implémenter.

# Product Requirements Document (PRD)
# FrancoScience — Scientific French Learning Platform for Moroccan Students

| Field | Value |
|---|---|
| Document Type | Product Requirements Document (PRD) |
| Product | FrancoScience |
| Market | Morocco |
| Status | Formal Enterprise Draft v2.0 — V1 Scope |
| Owner | Klexivo |
| Prepared For | Product, Engineering, QA, Content Operations, Business Operations |
| Last Updated | 2026-07-18 |

## 1. Purpose of This Document

### 1.1 Objective
This Product Requirements Document defines the formal V1 scope for FrancoScience, a Moroccan educational technology platform focused on improving students’ comprehension of scientific French used in Mathematics, Physics & Chemistry, and Life & Earth Sciences.

This document is written to support enterprise-grade execution across product, engineering, QA, content, and operations. It establishes the business problem, product scope, user journeys, functional requirements, non-functional requirements, operational rules, conceptual data requirements, and implementation constraints required to deliver V1 in a controlled and testable manner.

### 1.2 Intended Audience
This document is intended for:
- Product management
- Solution architects
- Engineering teams
- QA teams
- UI/UX teams
- Content operations teams
- Business and administrative operations teams

### 1.3 Requirement Traceability
All formal requirements are identified using requirement IDs such as `FR-01`, `NFR-01`, and `BR-01` to ensure traceability across backlog items, implementation tasks, QA test cases, and future change requests.

### 1.4 Implementation Position
This PRD is product-led and implementation-aware. Unlike an implementation-agnostic concept note, this document explicitly records approved V1 technology decisions because they materially affect architecture, delivery planning, and operational readiness.

Approved V1 implementation stack:
- **Database:** MySQL
- **Backend:** Laravel API, latest stable version
- **Frontend Web Application:** Next.js, latest stable version, with PWA capabilities
- **Native Mobile Application:** Explicitly out of scope for V1

## 2. Executive Summary

FrancoScience is a Moroccan EdTech platform designed to address a specific and recurring educational barrier: many students in French-medium scientific pathways underperform not because they lack scientific reasoning ability, but because they struggle to understand the French terminology, instructional verbs, sentence structures, and exercise wording used in school content and examinations.

V1 will deliver a structured and operationally viable platform that enables:
- student onboarding through admin-created accounts or approved user self-registration flows,
- placement testing,
- configurable multi-week learning programs,
- contextual learning through words, sentences, and exercise-based content,
- audio pronunciation and listening for words and sentences,
- parent visibility into student progress,
- administrative management of accounts and subscriptions,
- proof-of-payment upload and manual validation by administrators,
- and web-based mobile-first access through a Next.js PWA.

V1 will **not** include:
- online payment processing,
- a trial-period monetization model,
- or a native mobile app.

The product’s commercial and operational model in V1 is intentionally controlled: subscription access is activated only after proof of payment is submitted by the user and validated by an administrator.

## 3. Problem Statement

### 3.1 Core Problem
A large number of Moroccan students in scientific tracks experience a language-comprehension gap when engaging with French-medium scientific education. They may understand the scientific concept itself yet fail to decode:
- scientific terminology,
- exercise instructions,
- action verbs such as *calculer*, *déduire*, *justifier*, and *comparer*,
- and the phrasing of written questions.

### 3.2 Market Failure of Existing Alternatives
Current alternatives do not solve this problem adequately:
- General French-learning applications teach daily-life language rather than scientific academic language.
- Private tutoring is expensive, inconsistent, and difficult to standardize.
- Free educational content lacks structured progression, measurable outcomes, and parent-facing accountability.

### 3.3 Business Opportunity
This problem is recurrent, curriculum-linked, and highly relevant to Moroccan families. The paying decision-maker is typically the parent, while the learning beneficiary is the student. This creates a strong opportunity for a parent-trust-driven subscription product centered on measurable improvement.

## 4. Product Vision and Goals

### 4.1 Product Vision
FrancoScience will be the leading Moroccan digital platform for structured scientific French learning, helping students understand the language of school science and enabling parents to monitor credible progress through a controlled, measurable learning journey.

### 4.2 Business Goals
- **BG-01:** Validate a sustainable subscription model for scientific French learning in the Moroccan market.
- **BG-02:** Establish trust with parents through visible outcomes, operational clarity, and reliable access management.
- **BG-03:** Build a scalable content and platform model that supports future expansion by grade level, subject, and delivery format.

### 4.3 Product Goals
- **PG-01:** Provide a test-to-result learning flow that helps students improve comprehension of scientific French in context.
- **PG-02:** Provide parents with transparent progress visibility and subscription status clarity.
- **PG-03:** Provide administrators with effective operational control over account creation, access provisioning, payment validation, and content configuration.
- **PG-04:** Ensure V1 is architected for maintainability, extensibility, and future platform expansion.

### 4.4 Non-Goals for V1
The following are explicitly out of scope for V1:
- Native iOS or Android mobile application
- Online payment gateway integration
- Trial-period-based monetization
- Open-ended AI tutoring or conversational tutoring
- Institutional/teacher portal
- General French learning beyond scientific school context

## 5. Target Users and Stakeholders

### 5.1 Student Persona
The primary end user is the student, generally aged approximately 11 to 17, studying within grade levels where scientific content is encountered in French. The student requires:
- short, structured learning sessions,
- contextual content rather than isolated vocabulary,
- immediate feedback,
- and motivational reinforcement.

### 5.2 Parent Persona
The primary commercial decision-maker is the parent. The parent requires:
- a credible educational proposition,
- visible evidence of student progress,
- a simple and understandable subscription process,
- and confidence that the platform is practically helping the child.

### 5.3 Admin Persona
The primary operational stakeholder is the admin user, who requires the ability to:
- create and manage accounts,
- distribute credentials,
- review payment receipts,
- activate subscriptions,
- manage content,
- configure program structures,
- and monitor user and subscription status.

## 6. Success Metrics

### 6.1 Product Performance Metrics
- Placement test completion rate
- Account activation rate
- Lesson completion rate
- Program completion rate
- Audio playback usage rate for words and sentences
- Parent dashboard usage rate
- Improvement delta between placement and final assessment

### 6.2 Commercial and Operational Metrics
- Payment proof submission rate
- Payment proof validation turnaround time
- Subscription activation rate
- Time from account creation to first login
- Support cases related to access or payment status

## 7. Scope Definition

### 7.1 In Scope for V1
V1 shall include the following capabilities:
- parent and student account management,
- admin-created account workflows,
- controlled user self-registration where approved,
- placement test delivery,
- configurable learning programs,
- contextual vocabulary and sentence learning,
- audio pronunciation and listening for words and sentences,
- progress tracking,
- result generation,
- parent dashboard,
- admin dashboard,
- proof-of-payment submission,
- manual subscription validation and activation,
- Arabic-first responsive web experience,
- and PWA capabilities.

### 7.2 Out of Scope for V1
V1 shall exclude the following capabilities:
- native mobile applications,
- online payments,
- automated payment confirmation through banking or gateway systems,
- trial-based access periods,
- teacher or school administration portals,
- and English-language learning tracks.

### 7.3 Strategic Scope Clarifications
- V1 is a web product with PWA behavior, not a mobile application program.
- V1 is a manually controlled subscription business operationally supported by administrators.
- V1 is a scientific French learning platform, not a full tutoring replacement for school science curricula.

## 8. Core User Journeys

### 8.1 Primary Commercial Journey: Parent Contact → Account Creation → Test → Result → Paying Parent
1. A parent expresses interest through advertising, referral, or direct contact.
2. An account is created either by an administrator or by the user through an approved self-registration flow.
3. Login credentials are communicated to the user through phone or email, either immediately or in a later operational step.
4. The student accesses the platform and completes the placement test.
5. The system generates and stores the result.
6. The parent submits proof of payment to request subscription activation.
7. An administrator validates the proof of payment.
8. The administrator activates the subscription.
9. The student receives access to the subscribed learning program.

### 8.2 Secondary Commercial Journey: Visitor → Test → Account Creation → Result → Paying Parent
1. A visitor lands on the platform.
2. The visitor completes the test or test preview flow.
3. An account is created or completed after the test flow.
4. The user accesses the full result after account establishment.
5. The parent submits proof of payment.
6. An administrator reviews and validates the payment proof.
7. The administrator activates the subscription.

### 8.3 Learning Journey
1. The student logs in.
2. The student accesses the assigned learning program.
3. The student studies contextual content including words, sentences, examples, exercises, and supporting audio.
4. The student completes a lesson check or quiz.
5. Progress is stored and reflected in parent and admin views.
6. At the end of the configured program, a final result is produced.

### 8.4 Parent Monitoring Journey
1. The parent logs in.
2. The parent views student progress, current program status, and recent performance.
3. The parent reviews subscription status.
4. If needed, the parent submits proof of payment or checks subscription activation progress.

### 8.5 Critical Journey Constraint
There is **no trial period in V1**. Access to subscribed learning content is governed by account status and admin-validated subscription activation.

## 9. Functional Requirements

Each requirement is assigned one of the following priorities:
- **P0:** Mandatory for V1 launch
- **P1:** Important and recommended shortly after launch if not included at launch
- **P2:** Planned for a later phase and not required for V1 launch

### 9.1 Account and Access Management
- **FR-01 (P0):** The system shall support administrator-created user accounts for parents and/or students.
- **FR-02 (P0):** The system shall support user self-registration where the approved business flow permits it.
- **FR-03 (P0):** The system shall support login using phone number or email, according to the account data configured for the user.
- **FR-04 (P0):** The system shall support later delivery of initial login credentials to the user through phone or email after account creation.
- **FR-05 (P0):** The system shall support secure password-based authentication.
- **FR-06 (P0):** The system shall support password reset and account recovery workflows.
- **FR-07 (P1):** The system should support role-specific account states such as invited, pending activation, active, suspended, and archived.

### 9.2 Placement Testing
- **FR-08 (P0):** The system shall support placement testing by subject and level.
- **FR-09 (P0):** The system shall support visitor test or test-preview flows as part of the acquisition funnel.
- **FR-10 (P0):** The system shall store placement test attempts and outcomes.
- **FR-11 (P0):** The system shall associate placement results with the relevant user account once the account exists.
- **FR-12 (P0):** The system shall generate a structured placement result that can be used to guide program entry and reporting.

### 9.3 Program Structure and Content Delivery
- **FR-13 (P0):** The system shall support configurable program duration defined in weeks.
- **FR-14 (P0):** The system shall allow administrators to configure different program lengths, including but not limited to 5, 10, 15, or other valid week counts.
- **FR-15 (P0):** The system shall organize content into structured programs, weeks, lessons, and learning items.
- **FR-16 (P0):** The system shall deliver scientific French learning content in contextual form rather than as isolated vocabulary-only lists.
- **FR-17 (P0):** Each learning item shall support, where applicable, French content, Arabic explanation or translation, and contextual usage.
- **FR-18 (P0):** The system shall support words and sentences as primary learning units in V1.
- **FR-19 (P0):** The system shall support associated examples and exercise context for words and sentences.
- **FR-20 (P0):** The system shall support quizzes or short comprehension checks within the learning flow.

### 9.4 Audio Pronunciation and Listening
- **FR-21 (P0):** The system shall support audio pronunciation playback for words.
- **FR-22 (P0):** The system shall support audio playback for sentence-level listening.
- **FR-23 (P0):** Audio support shall be available within the student learning experience for relevant content items.
- **FR-24 (P1):** The system should support admin management of audio assets, including upload, replacement, and activation states.

### 9.5 Learning Progress and Results
- **FR-25 (P0):** The system shall track student progress at the lesson, week, and program levels.
- **FR-26 (P0):** The system shall allow a student to resume from the last valid learning position.
- **FR-27 (P0):** The system shall provide immediate result feedback after quizzes or checks.
- **FR-28 (P0):** The system shall store performance history sufficient for parent and admin reporting.
- **FR-29 (P0):** The system shall generate an end-of-program result or assessment outcome.

### 9.6 Parent Dashboard and Parent Experience
- **FR-30 (P0):** The system shall provide a parent-facing dashboard.
- **FR-31 (P0):** The parent dashboard shall display student progress, program status, and recent performance indicators.
- **FR-32 (P0):** The parent dashboard shall display subscription status information.
- **FR-33 (P0):** The parent dashboard shall allow the parent to submit proof of payment when required.
- **FR-34 (P1):** The system should support management of multiple children under one parent account if the subscription model requires it.

### 9.7 Subscription and Monetization
- **FR-35 (P0):** V1 shall not require or support online payment processing.
- **FR-36 (P0):** The system shall support proof-of-payment submission by the user.
- **FR-37 (P0):** The system shall support administrator review of submitted payment proof.
- **FR-38 (P0):** The system shall support administrator confirmation of payment validity.
- **FR-39 (P0):** The system shall support manual subscription activation by an administrator after payment proof validation.
- **FR-40 (P0):** The system shall maintain subscription states including pending, under review, active, suspended, and expired.
- **FR-41 (P0):** The system shall preserve payment-proof and subscription-activation history for audit and support purposes.
- **FR-42 (P0):** The system shall allow admin-controlled account creation followed by later credential delivery to the user.

### 9.8 Admin and Back-Office Operations
- **FR-43 (P0):** The system shall provide an admin dashboard for operational management.
- **FR-44 (P0):** The system shall allow administrators to create, view, edit, and manage user accounts.
- **FR-45 (P0):** The system shall allow administrators to review payment proofs and activate or reject subscription requests.
- **FR-46 (P0):** The system shall allow administrators to configure program structures, including week counts.
- **FR-47 (P0):** The system shall allow administrators to manage content items, lessons, and related metadata.
- **FR-48 (P0):** The system shall allow administrators to view student progress and subscription status for support purposes.
- **FR-49 (P1):** The system should support structured operational notes or internal comments on user accounts and payment validations.

### 9.9 Notifications and Communications
- **FR-50 (P0):** The system shall support communication of login credentials to users after account creation.
- **FR-51 (P0):** The system shall support operational notifications related to payment-proof status and subscription activation.
- **FR-52 (P1):** The system should be architected to support future communication channel expansion such as SMS, email automation, or messaging integrations.

### 9.10 Localization and Language Support
- **FR-53 (P0):** The platform interface shall be Arabic-first.
- **FR-54 (P0):** The interface shall support right-to-left rendering where required.
- **FR-55 (P0):** Educational content shall support bilingual French and Arabic presentation.
- **FR-56 (P1):** The system should be architected so that additional interface languages can be added later without structural redesign.

### 9.11 Reporting and Analytics
- **FR-57 (P0):** The system shall record account lifecycle events, test activity, learning progress, payment-proof submissions, subscription activations, and key admin actions.
- **FR-58 (P0):** The system shall provide operational reporting for user activation, subscription validation, and learning progress.
- **FR-59 (P1):** The system should support exportable analytical views for management review.

## 10. Conceptual Data Requirements

The platform must be able to represent, at minimum, the following conceptual entities:
- User Account
- Parent Profile
- Student Profile
- Admin User
- Authentication Credential
- Subject
- Grade Level
- Program
- Program Week
- Lesson
- Learning Item
- Word
- Sentence
- Audio Asset
- Placement Test
- Test Attempt
- Placement Result
- Progress Record
- Result Record
- Payment Proof
- Subscription
- Subscription Activation Event
- Audit Log

### 10.1 Conceptual Relationship Rules
- One parent profile may be associated with one or more student profiles.
- One student profile may be associated with one or more subject programs depending on product rules.
- One program contains one or more weeks.
- One week contains one or more lessons.
- One lesson contains one or more learning items and optional assessment items.
- One payment proof may be linked to a subscription request or activation workflow.
- Subscription activation requires explicit admin action in V1.

## 11. Business Rules

- **BR-01:** There is no trial period in V1.
- **BR-02:** Online payment is not supported in V1.
- **BR-03:** Subscription access shall remain inactive until an administrator validates payment proof and activates the subscription.
- **BR-04:** The platform shall support account creation initiated by an administrator as a primary V1 operational model.
- **BR-05:** Credentials may be sent to the user after account creation through phone or email.
- **BR-06:** Program duration shall be configurable and shall not be hardcoded to a single fixed duration.
- **BR-07:** Audio support for words and sentences is mandatory for V1.
- **BR-08:** Parent-facing and admin-facing progress representations must remain data-consistent.
- **BR-09:** Historical learning and payment-validation records must be retained for audit and support purposes.

## 12. Non-Functional Requirements

### 12.1 Technology Requirements
- **NFR-01:** The primary database shall be MySQL.
- **NFR-02:** The backend application layer shall be implemented as a Laravel API using the latest stable version approved at build start.
- **NFR-03:** The frontend web application shall be implemented using Next.js using the latest stable version approved at build start.
- **NFR-04:** The frontend shall support Progressive Web App capabilities for mobile-first access.
- **NFR-05:** No native mobile application shall be included in V1 scope.

### 12.2 Product Quality Requirements
- **NFR-06:** The user experience shall be mobile-first and fully usable on common smartphone form factors.
- **NFR-07:** The platform shall remain usable under average mobile network conditions relevant to the Moroccan market.
- **NFR-08:** Authentication, authorization, and sensitive operational actions shall be implemented securely and in a role-aware manner.
- **NFR-09:** Progress, subscription, and payment-validation data shall remain consistent across student, parent, and admin views.
- **NFR-10:** The system shall support maintainable extension for future content growth, communication channels, and additional program configurations.
- **NFR-11:** Auditability shall be preserved for critical admin actions affecting account access, subscription status, and payment validation.
- **NFR-12:** Arabic interface rendering and bilingual content presentation shall be reliable and visually correct.

## 13. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Manual receipt validation creates operational backlog | High | Define admin workflows, status states, and processing SLAs early |
| Credential delivery process becomes inconsistent | Medium | Standardize account creation and credential dispatch procedures |
| Audio asset creation expands content scope excessively | Medium | Restrict V1 audio scope to words and sentences only |
| Program configurability introduces content governance complexity | Medium | Enforce structured admin configuration rules and validation |
| Absence of online payment slows conversion | Medium | Keep receipt submission and activation workflow simple, transparent, and fast |
| Parent trust is reduced by unclear subscription state | High | Expose visible status tracking for payment review and activation |

## 14. Release Plan

### 14.1 V1 Launch Scope
The V1 launch shall include:
- admin-created account support,
- approved self-registration support,
- placement testing,
- configurable multi-week programs,
- words and sentence-based contextual learning,
- audio pronunciation and listening,
- progress tracking,
- parent dashboard,
- admin dashboard,
- proof-of-payment submission,
- manual payment validation,
- manual subscription activation,
- and a Next.js PWA web experience backed by Laravel API and MySQL.

### 14.2 Explicit Exclusions from V1 Launch
The V1 launch shall exclude:
- native mobile apps,
- online payment integration,
- and trial-based monetization.

## 15. Open Questions

The following items should be finalized during implementation planning if not already locked by business stakeholders:
- Which channel is primary for credential delivery in V1: phone, email, or both?
- What is the formal service-level target for payment-proof review and subscription activation?
- Which account creation scenarios are admin-only versus hybrid self-registration?
- What is the approved initial subscription catalog and pricing structure for manual operations?

## 16. Sign-Off Criteria

This PRD shall be considered ready for execution when stakeholders confirm the following V1 decisions:
- no trial period,
- no online payment,
- admin-validated receipt-based subscription activation,
- admin-created accounts as a supported primary flow,
- configurable program week counts,
- audio support for words and sentences,
- MySQL as the database,
- Laravel API as the backend,
- Next.js with PWA capabilities as the frontend,
- and no native mobile application in V1.
