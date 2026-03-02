import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ConsumerSidebarComponent } from '../consumer-sidebar/consumer-sidebar.component';

@Component({
  selector: 'app-consumer-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, ConsumerSidebarComponent],
  templateUrl: './consumer-layout.component.html',
})
export class ConsumerLayoutComponent {
  sidebarOpen = false;

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
