document.addEventListener("DOMContentLoaded", function () {
    const center = document.getElementById("notificationCenter");
    if (!center) return;
    const toggle = document.getElementById("notificationToggle");
    const dropdown = document.getElementById("notificationDropdown");
    const badge = document.getElementById("notificationBadge");
    const list = document.getElementById("notificationList");
    const subtitle = document.getElementById("notificationSubtitle");
    const markAllButton = document.getElementById("markAllRead");
    const indexUrl = center.dataset.indexUrl;
    const countUrl = center.dataset.countUrl;
    const readUrl = center.dataset.readBaseUrl;
    const csrfToken = document.querySelector(
        'meta[name="csrf-token"]',
    )?.content;
    let loaded = false;
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;",
            }[char];
        });
    }
    async function updateCount() {
        try {
            const response = await fetch(countUrl, {
                headers: {
                    Accept: "application/json",
                },
            });
            if (!response.ok) return;
            const data = await response.json();
            const count = data.unread_count;
            badge.textContent = count > 99 ? "99+" : count;
            badge.classList.toggle("d-none", count === 0);
            subtitle.textContent =
                count === 0
                    ? "You're all caught up!"
                    : `You have ${count} unread notification${count === 1 ? "" : "s"}.`;
        } catch (error) {
            console.error("Notification count error:", error);
        }
    }
    async function loadNotifications() {
        list.innerHTML =
            '<div class="notification-loading">Loading notifications...</div>';
        try {
            const response = await fetch(indexUrl, {
                headers: {
                    Accept: "application/json",
                },
            });
            if (!response.ok) throw new Error("Unable to load notifications.");
            const data = await response.json();
            if (!data.notifications.length) {
                list.innerHTML = `
                    <div class="notification-empty">
                        <i class="bi bi-bell-slash" style="font-size:25px;"></i>
                        <p>No notifications yet.</p>
                    </div>
                `;
                loaded = true;
                return;
            }
            list.innerHTML = data.notifications
                .map((notification) => {
                    const title = notification.data.title || "Notification";
                    const message = notification.data.message || "";
                    const url = notification.data.url || "#";
                    return `
                    <div class="notification-item ${notification.read_at ? "" : "unread"}"
                         data-id="${escapeHTML(notification.id)}"
                         data-url="${escapeHTML(url)}">
                        <div class="notification-content">
                            <strong>${escapeHTML(title)}</strong>
                            <p>${escapeHTML(message)}</p>
                        </div>
                    </div>
                `;
                })
                .join("");
            loaded = true;
        } catch (error) {
            list.innerHTML = `
                <div class="notification-empty">
                    Unable to load notifications.
                </div>
            `;
            console.error(error);
        }
    }
    toggle.addEventListener("click", async function () {
        dropdown.classList.toggle("active");
        if (dropdown.classList.contains("active")) {
            await loadNotifications();
            loaded = true;
        }
    });
    document.addEventListener("click", function (event) {
        if (!center.contains(event.target)) {
            dropdown.classList.remove("active");
        }
    });
    list.addEventListener("click", async function (event) {
        const item = event.target.closest(".notification-item");
        if (!item) return;
        const id = item.dataset.id;
        const url = item.dataset.url;
        if (item.classList.contains("unread")) {
            try {
                const response = await fetch(
                    `${readUrl}/${encodeURIComponent(id)}/read`,
                    {
                        method: "PATCH",
                        headers: {
                            "X-CSRF-TOKEN": csrfToken,
                            Accept: "application/json",
                        },
                    },
                );
                if (!response.ok)
                    throw new Error("Unable to mark notification as read.");
            } catch (error) {
                console.error(error);
                return;
            }
        }
        if (url && url !== "#") {
            window.location.href = url;
        } else {
            item.classList.remove("unread");
            await updateCount();
        }
    });
    markAllButton.addEventListener("click", async function () {
        try {
            const response = await fetch(`${readUrl}/read-all`, {
                method: "PATCH",
                headers: {
                    "X-CSRF-TOKEN": csrfToken,
                    Accept: "application/json",
                },
            });
            if (!response.ok)
                throw new Error("Unable to update notifications.");
            await updateCount();
            await loadNotifications();
        } catch (error) {
            console.error(error);
        }
    });
    updateCount();
    setInterval(updateCount, 30000);
});
