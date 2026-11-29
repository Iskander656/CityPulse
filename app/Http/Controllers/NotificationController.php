<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
class NotificationController extends Controller
{
    public function index(): JsonResponse 
    {
        $user = auth()->user();

        return response()->json([
            'notifications' => $user->notifications()
            ->latest()
            ->take(15)
            ->get(),
            'unread_count' => $user->unreadNotifications()->count(),
        ]);
    }

    public function unreadCount(): JsonResponse
    {
        return response()->json([
            'unread_count' => auth()->user()->unreadNotifications()->count(),
        ]);
    }

    public function markAsRead(string $id): JsonResponse 
    {
        $notification = auth()->user()
        ->notifications()
        ->whereKey($id)
        ->firstOrFail();

        $notification->markAsRead();

        return response()->json([
            'message' => 'Notification marked as read.',
        ]);
    }

    public function markAllAsRead(): JsonResponse
    {
        auth()->user()
        ->unreadNotifications()
        ->update(['read_at' => now()]);

        return response()->json([
            'message' => 'All notifications marked as read.'
        ]);
    }
    
}