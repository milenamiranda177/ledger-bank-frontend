import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { WalletService } from '../../../core/services/wallet.service';
import { Wallet } from '../../../core/models/wallet.model';

type TransferType = 'Debit' | 'Credit' | 'Transfer';

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DragDropModule, CurrencyPipe],
  templateUrl: './transfers.component.html',
  styleUrl: './transfers.component.scss'
})
export class TransfersComponent {

  // ── Servicios ──────────────────────────────────────────────
  private walletSvc = inject(WalletService);
  private fb = inject(FormBuilder);

  // ── Estado del formulario ───────────────────────────────────
  transferType = signal<TransferType>('Debit');
  submitted = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  // ── Listas drag & drop ──────────────────────────────────────
  fromList = signal<Wallet[]>([]);
  toList = signal<Wallet[]>([]);

  // ── Pool de billeteras disponibles ──────────────────────────
  private _availablePool = signal<Wallet[]>([]);
  private _syncPool = effect(() => {
    const usedIds = new Set([
      ...this.fromList().map(w => w.id),
      ...this.toList().map(w => w.id),
    ]);
    this._availablePool.set(
      this.walletSvc.wallets().filter(w => !usedIds.has(w.id))
    );
  }, { allowSignalWrites: true });

  // ── Señales expuestas desde el servicio ─────────────────────
  wallets = this.walletSvc.wallets;
  loading = this.walletSvc.transferLoading;
  availablePool = this._availablePool.asReadonly();

  types = [
    {
      value: 'Debit' as TransferType,
      label: 'Débito',
      desc: 'Retirar fondos',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
    },
    {
      value: 'Credit' as TransferType,
      label: 'Crédito',
      desc: 'Añadir fondos',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
    },
    {
      value: 'Transfer' as TransferType,
      label: 'Transferir',
      desc: 'Entre billeteras',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    },
  ];

  currentTypeLabel = computed(() => {
    const map: Record<string, string> = {
      Debit: 'Registrar débito',
      Credit: 'Registrar crédito',
      Transfer: 'Realizar transferencia',
    };
    return map[this.transferType()] ?? '';
  });

  form = this.fb.group({
    fromWalletId: [''],
    toWalletId: ['', Validators.required],
    amount: [null, [Validators.required, Validators.min(0.01)]],
    description: [''],
  });

  setType(type: TransferType): void {
    this.transferType.set(type);
    this.successMsg.set('');
    this.errorMsg.set('');
    this.submitted.set(false);
    this.fromList.set([]);
    this.toList.set([]);
    this._availablePool.set(this.walletSvc.wallets()); // ← resetea el pool
    this.form.reset();
    if (type !== 'Transfer') {
      this.form.get('fromWalletId')?.clearValidators();
    } else {
      this.form.get('toWalletId')?.clearValidators();
      this.form.get('fromWalletId')?.setValidators(Validators.required);
    }
    this.form.get('fromWalletId')?.updateValueAndValidity();
    this.form.get('toWalletId')?.updateValueAndValidity();
  }

  onDrop(event: CdkDragDrop<Wallet[]>, zone: 'from' | 'to' | 'available'): void {

    if (event.previousContainer === event.container) return;

    const wallet: Wallet = event.previousContainer.data[event.previousIndex];

    switch (zone) {
      case 'from': this.dropOnFrom(wallet); break;
      case 'to': this.dropOnTo(wallet); break;
      case 'available': this.dropOnAvailable(wallet); break;
    }
  }

  private dropOnFrom(wallet: Wallet): void {
    this.returnCurrentToPool(this.fromList());
    this.removeFromPool(wallet);
    this.toList.update(list => this.excludeWallet(list, wallet));
    this.fromList.set([wallet]);
    this.form.patchValue({ fromWalletId: wallet.id });
  }

  private dropOnTo(wallet: Wallet): void {
    this.returnCurrentToPool(this.toList());
    this.removeFromPool(wallet);
    this.fromList.update(list => this.excludeWallet(list, wallet));
    this.toList.set([wallet]);
    this.form.patchValue({ toWalletId: wallet.id });
  }

  private dropOnAvailable(wallet: Wallet): void {
    this.fromList.update(list => this.excludeWallet(list, wallet));
    this.toList.update(list => this.excludeWallet(list, wallet));
    this._availablePool.update(pool =>
      pool.find(w => w.id === wallet.id) ? pool : [...pool, wallet]
    );
    if (this.form.value.fromWalletId === wallet.id) this.form.patchValue({ fromWalletId: '' });
    if (this.form.value.toWalletId === wallet.id) this.form.patchValue({ toWalletId: '' });
  }

  private returnCurrentToPool(current: Wallet[]): void {
    if (current.length > 0) {
      this._availablePool.update(pool => [...pool, current[0]]);
    }
  }

  private removeFromPool(wallet: Wallet): void {
    this._availablePool.update(pool => this.excludeWallet(pool, wallet));
  }

  private excludeWallet(list: Wallet[], wallet: Wallet): Wallet[] {
    return list.filter(w => w.id !== wallet.id);
  }

  fieldErr(name: string): boolean {
    const c = this.form.get(name);
    return !!(c?.invalid && (c.touched || this.submitted()));
  }

  submit(): void {
    this.resetMessages();
    this.submitted.set(true);

    if (!this.prepareForm()) return;
    if (!this.validateForm()) return;

    this.executeTransfer();
  }

  private resetMessages(): void {
    this.successMsg.set('');
    this.errorMsg.set('');
  }

  private prepareForm(): boolean {
    if (this.transferType() !== 'Transfer') return true;

    if (!this.fromList().length || !this.toList().length) return false;

    this.form.patchValue({
      fromWalletId: this.fromList()[0]?.id,
      toWalletId: this.toList()[0]?.id,
    });

    return true;
  }

  private validateForm(): boolean {
    if (this.form.valid) return true;
    this.form.markAllAsTouched();
    return false;
  }

  private executeTransfer(): void {
    const { fromWalletId, toWalletId, amount, description } = this.form.value;

    this.walletSvc.transfer({
      fromWalletId: fromWalletId || undefined,
      toWalletId: toWalletId!,
      amount: amount!,
      type: this.transferType(),
      description: description || undefined,
    }).subscribe({
      next: () => this.onTransferSuccess(),
      error: (err) => this.onTransferError(err),
    });
  }

  private onTransferSuccess(): void {
    this.successMsg.set('¡Operación realizada exitosamente!');
    this.form.reset();
    this.submitted.set(false);
    this.fromList.set([]);
    this.toList.set([]);
    setTimeout(() => this.successMsg.set(''), 5000);
  }

  private onTransferError(err: any): void {
    this.errorMsg.set(this.parseError(err));
  }

  private parseError(err: any): string {
    if (err?.error?.message) return err.error.message;
    if (err?.status === 400) return 'Datos inválidos. Verifica los campos e intenta nuevamente.';
    return 'Error al procesar la operación. Verifica tu conexión.';
  }
}
