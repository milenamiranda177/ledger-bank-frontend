import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { WalletService } from '../../core/services/wallet.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private auth = inject(AuthService);
  private walletSvc = inject(WalletService);

  user = this.auth.user;
  totalBalance = this.walletSvc.totalBalance;
  walletCount = () => this.walletSvc.wallets().length;

  userInitial = () => this.auth.user()?.name?.charAt(0).toUpperCase() ?? 'U';

  ngOnInit(): void {
    this.walletSvc.loadWallets();
  }

  logout(): void {
    this.auth.logout();
  }
}
