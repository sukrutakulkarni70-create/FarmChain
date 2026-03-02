import { Injectable } from '@angular/core';

export interface Notification {
    id: number;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private readonly STORAGE_KEY = 'fcx_notifications';

    constructor() { }

    /**
     * Helper to write the current list to localStorage
     */
    private save(notifications: Notification[]): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notifications));
    }

    /**
     * Creates a new notification and adds it to the list
     */
    addNotification(title: string, message: string): void {
        const notifications = this.getNotifications();
        const newNotification: Notification = {
            id: Date.now(),
            title,
            message,
            isRead: false,
            createdAt: new Date()
        };

        // Add to the beginning so newest appears first
        notifications.unshift(newNotification);
        this.save(notifications);
    }

    /**
     * Retrieves all notifications from localStorage
     */
    getNotifications(): Notification[] {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (!stored) return [];

        try {
            const parsed = JSON.parse(stored);
            // Ensure we restore Date objects
            return parsed.map((n: any) => ({
                ...n,
                createdAt: new Date(n.createdAt)
            }));
        } catch (e) {
            console.error('Error parsing notifications from storage', e);
            return [];
        }
    }

    /**
     * Marks a specific notification as read by ID
     */
    markAsRead(id: number): void {
        const notifications = this.getNotifications();
        const index = notifications.findIndex(n => n.id === id);
        if (index !== -1) {
            notifications[index].isRead = true;
            this.save(notifications);
        }
    }

    /**
     * Returns the count of unread (isRead: false) notifications
     */
    getUnreadCount(): number {
        return this.getNotifications().filter(n => !n.isRead).length;
    }
}
