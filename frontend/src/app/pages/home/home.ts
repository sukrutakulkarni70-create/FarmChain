import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface Stat {
  value: string;
  label: string;
  suffix?: string;
}

interface Step {
  icon: string;
  title: string;
  description: string;
}

interface Feature {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  isVisible = {
    stats: false,
    howItWorks: false,
    features: false
  };

  stats: Stat[] = [
    { value: '100', suffix: '%', label: 'Traceable' },
    { value: '24/7', label: 'Live Sync' },
    { value: '0', suffix: '%', label: 'Counterfeit' },
    { value: '1M+', label: 'Products' }
  ];

  steps: Step[] = [
    {
      icon: '🌱',
      title: 'Farmer Uploads',
      description: 'Farmers register their harvest with detailed quality metrics and blockchain verification.'
    },
    {
      icon: '🚚',
      title: 'Distributor Updates',
      description: 'Supply chain partners update product status with real-time tracking and verification.'
    },
    {
      icon: '🛒',
      title: 'Consumer Verifies',
      description: 'End consumers scan QR codes to verify authenticity and view complete product history.'
    }
  ];

  features: Feature[] = [
    {
      icon: 'brain',
      title: 'AI Quality Scoring',
      description: 'Advanced machine learning algorithms analyze product quality and provide predictive insights.'
    },
    {
      icon: 'qr',
      title: 'QR Code Tracking',
      description: 'Unique QR codes for every product enable instant verification and traceability.'
    },
    {
      icon: 'bell',
      title: 'Live Notifications',
      description: 'Real-time alerts keep all stakeholders informed about supply chain updates.'
    },
    {
      icon: 'mail',
      title: 'Email Alerts',
      description: 'Automated SMTP notifications ensure critical updates reach the right people.'
    },
    {
      icon: 'shield',
      title: 'Secure Ledger',
      description: 'Immutable blockchain records provide tamper-proof product history and verification.'
    },
    {
      icon: 'layout',
      title: 'Role-Based Dashboards',
      description: 'Customized interfaces for farmers, distributors, retailers, and consumers.'
    }
  ];

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('fcx_token');
  }

  get isFarmer(): boolean {
    return localStorage.getItem('fcx_role') === 'ROLE_FARMER';
  }

  @HostListener('window:scroll')
  onScroll() {
    const checkVisibility = (elementId: string, key: keyof typeof this.isVisible) => {
      const element = document.getElementById(elementId);
      if (element) {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
          this.isVisible[key] = true;
        }
      }
    };

    checkVisibility('stats-section', 'stats');
    checkVisibility('how-it-works', 'howItWorks');
    checkVisibility('features', 'features');
  }
}
