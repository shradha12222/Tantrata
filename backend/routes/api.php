<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ProjectServiceController;
use App\Http\Controllers\Api\ReminderController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\StaffController;
use Illuminate\Support\Facades\Route;

Route::get('/dashboard', [DashboardController::class, 'index']);

Route::patch('/billings/{billing}/mark-paid', [BillingController::class, 'markPaid']);
Route::apiResource('billings', BillingController::class);
Route::apiResource('clients', ClientController::class);
Route::apiResource('services', ServiceController::class);
Route::apiResource('projects', ProjectController::class);
Route::get('/projects/{project}/services', [ProjectServiceController::class, 'index']);
Route::post('/projects/{project}/services', [ProjectServiceController::class, 'store']);
Route::get('/project-services/{projectService}', [ProjectServiceController::class, 'show']);
Route::patch('/project-services/{projectService}', [ProjectServiceController::class, 'update']);
Route::delete('/project-services/{projectService}', [ProjectServiceController::class, 'destroy']);
Route::post('/project-services/{projectService}/payments', [ProjectServiceController::class, 'recordPayment']);
Route::post('/project-services/{projectService}/renew', [ProjectServiceController::class, 'renew']);
Route::apiResource('staff', StaffController::class);

// Notifications & Reminders
Route::get('/reminders/dashboard', [ReminderController::class, 'dashboard']);
Route::post('/reminders/sync', [ReminderController::class, 'sync']);
Route::patch('/reminders/{reminder}/complete', [ReminderController::class, 'complete']);
Route::patch('/reminders/{reminder}/snooze', [ReminderController::class, 'snooze']);
Route::patch('/reminders/{reminder}/reschedule', [ReminderController::class, 'reschedule']);
Route::patch('/reminders/{reminder}/cancel', [ReminderController::class, 'cancel']);
Route::apiResource('reminders', ReminderController::class);

Route::get('/notifications', [NotificationController::class, 'index']);
Route::patch('/notifications/mark-all-read', [NotificationController::class, 'markAllRead']);
Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
Route::get('/reminder-settings', [NotificationController::class, 'settings']);
Route::put('/reminder-settings', [NotificationController::class, 'updateSettings']);

// Activity Log
Route::get('/activity-logs', [ActivityLogController::class, 'index']);
Route::post('/activity-logs', [ActivityLogController::class, 'store']);
