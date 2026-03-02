import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../../services/notification.service';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-consumer-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './consumer-notifications.component.html',
  styleUrls: ['./consumer-notifications.component.scss']
})
export class ConsumerNotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private productService = inject(ProductService);

  notifications = signal<Notification[]>([]);

  get unreadCount(): number {
    return this.notificationService.getUnreadCount();
  }

  ngOnInit() {
    this.refreshNotifications();
    this.checkProductsAndNotify();
  }

  private checkProductsAndNotify() {
    this.productService.getMarketProducts().subscribe({
      next: (products) => {
        if (products && products.length > 0) {
          const hasNotified = sessionStorage.getItem('fcx_notification_generated');
          if (!hasNotified) {
            this.notificationService.addNotification(
              "New Product Available 🌱",
              "Farmers have added fresh products to the marketplace."
            );
            sessionStorage.setItem('fcx_notification_generated', 'true');
            this.refreshNotifications();
          }
        }
      },
      error: (err) => console.error('Product fetch error', err)
    });
  }

  refreshNotifications() {
    this.notifications.set(this.notificationService.getNotifications());
  }

  markRead(id: number) {
    this.notificationService.markAsRead(id);
    this.refreshNotifications();
  }

  clearAll() {
    localStorage.removeItem('fcx_notifications');
    this.refreshNotifications();
  }
}
