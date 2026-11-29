<link rel="stylesheet" href="{{ asset('css/notifications/notification-center.css') }}">

<div class="notification-center" id="notificationCenter" data-index-url="{{ route('notifications.index') }}"
    data-count-url="{{ route('notifications.unread-count') }}" data-read-base-url="{{ url('/notifications') }}">

    {{-- Notification Bell --}}
    <button type="button" class="notification-toggle" id="notificationToggle" aria-label="Notifications">
        <i class="bi bi-bell"></i>
        <span class="notification-badge d-none" id="notification">0</span>
    </button>

    {{-- Notification Dropdown --}}
    <div class="notification-dropdown" id="notificationDropdown">
        <div class="notification-header">
            <h6>Notifications</h6>
            <span id="notificationSubtitle">You're all caught up!</span>
        </div>

        <button type="button" id="markAllRead" class="mark-all-read">Mark all as read</button>
    </div>

    <div class="notification-list" id="notificationList">
        <div class="notification-loading">
            Loading notifications...
        </div>
    </div>

    <div class="notification-footer">
        <a href="{{ route('notifications.index') }}">
            View all notifications
        </a>
    </div>
</div>
<script src="{{ asset('js/notifications/notification-center.js') }}" defer></script>
