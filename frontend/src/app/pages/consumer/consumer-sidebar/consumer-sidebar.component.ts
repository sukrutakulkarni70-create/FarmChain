import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-consumer-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './consumer-sidebar.component.html',
  styleUrls: ['./consumer-sidebar.component.scss'],
})
export class ConsumerSidebarComponent {
  private notificationService = inject(NotificationService);

  get unreadCount(): number {
    return this.notificationService.getUnreadCount();
  }
}
