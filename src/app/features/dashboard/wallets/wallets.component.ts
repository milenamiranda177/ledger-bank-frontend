import { Component, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WalletService } from '../../../core/services/wallet.service';
import { AuthService } from '../../../core/services/auth.service';
import { Wallet } from '../../../core/models/wallet.model';

@Component({
  selector: 'app-wallets',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './wallets.component.html',
  styleUrl: './wallets.component.scss'
})
export class WalletsComponent {
  private walletSvc = inject(WalletService);
  private authSvc   = inject(AuthService);
  private fb        = inject(FormBuilder);

  wallets        = this.walletSvc.wallets;
  selectedWallet = this.walletSvc.selectedWallet;
  transactions   = this.walletSvc.transactions;
  loadingWallets = this.walletSvc.loadingWallets;
  loadingTx      = this.walletSvc.loadingTx;
  creatingWallet = this.walletSvc.creatingWallet;
  abs            = Math.abs;
  
  showModal   = signal(false);
  createError = signal('');

  userId   = () => this.authSvc.user()?.id   ?? '';
  userName = () => this.authSvc.user()?.email ?? '';

  walletForm = this.fb.group({
    walletNumber: ['', [Validators.required, Validators.minLength(2)]],
  });

  previewJson = signal(this.buildPreview(''));

  private buildPreview(name: string): string {
    const payload = { userId: this.userId(), walletNumber: name || '...' };
    return JSON.stringify(payload, null, 2);
  }

  updatePreview(): void {
    this.previewJson.set(this.buildPreview(this.walletForm.value.walletNumber ?? ''));
  }

  openModal(): void {
    this.walletForm.reset();
    this.createError.set('');
    this.previewJson.set(this.buildPreview(''));
    this.showModal.set(true);
  }

  closeModal(): void {
    if (this.creatingWallet()) return;
    this.showModal.set(false);
    this.createError.set('');
  }

  fieldErr(name: string): boolean {
    const c = this.walletForm.get(name);
    return !!(c?.invalid && c.touched);
  }

  submitWallet(): void {
    this.walletForm.markAllAsTouched();
    if (this.walletForm.invalid) return;

    this.createError.set('');
    const { walletNumber } = this.walletForm.value;

    this.walletSvc.createWallet({
      userId: this.userId(),
      walletNumber: walletNumber!,
    }).subscribe({
      next: () => {
        this.showModal.set(false);
        this.walletForm.reset();
      },
      error: (err) => {
        this.createError.set(
          err.status === 409
            ? 'Ya existe una billetera con ese nombre.'
            : 'Error al crear la billetera. Intenta nuevamente.'
        );
      },
    });
  }

  selectWallet(wallet: Wallet): void {
    this.walletSvc.selectWallet(wallet);
  }
}
