import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Wallet, Transaction, TransferRequest, CreateWalletRequest } from '../models/wallet.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class WalletService {
  private readonly API = '/api';

  private _wallets = signal<Wallet[]>([]);
  private _selectedWallet = signal<Wallet | null>(null);
  private _transactions = signal<Transaction[]>([]);
  private _loadingWallets = signal(false);
  private _loadingTx = signal(false);
  private _transferLoading = signal(false);
  private _creatingWallet = signal(false);

  readonly wallets = this._wallets.asReadonly();
  readonly selectedWallet = this._selectedWallet.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly loadingWallets = this._loadingWallets.asReadonly();
  readonly loadingTx = this._loadingTx.asReadonly();
  readonly transferLoading = this._transferLoading.asReadonly();
  readonly creatingWallet = this._creatingWallet.asReadonly();
  readonly TRANSFER_ENDPOINTS: Record<string, string> = {
    Debit:    'wallets/debit',
    Credit:   'wallets/credit',
    Transfer: 'wallets/transfer',
  };
  readonly totalBalance = computed(() =>
    this._wallets().reduce((s, w) => s + w.balance, 0)
  );

  constructor(private http: HttpClient, private authService: AuthService) {}

  loadWallets(): void {
    const userId = this.authService.user()?.id;
    if (!userId) return;
    this._loadingWallets.set(true);
    this.http.get<Wallet[]>(`${this.API}/wallets/${userId}`).subscribe({
      next: (w) => { this._wallets.set(w); this._loadingWallets.set(false); },
      error: () => this._loadingWallets.set(false),
    });
  }

  selectWallet(wallet: Wallet): void {
    this._selectedWallet.set(wallet);
    this._loadingTx.set(true);
    this._transactions.set([]);
    this.http.get<Transaction[]>(`${this.API}/wallets/${wallet.id}/transactions`).subscribe({
      next: (txs) => { this._transactions.set(txs); this._loadingTx.set(false); },
      error: () => this._loadingTx.set(false),
    });
  }

  clearSelectedWallet(): void {
    this._selectedWallet.set(null);
    this._transactions.set([]);
  }

  createWallet(payload: CreateWalletRequest): Observable<Wallet> {
    this._creatingWallet.set(true);
    return this.http.post<Wallet>(`${this.API}/wallets`, payload).pipe(
      tap(() => { this._creatingWallet.set(false); this.loadWallets(); }),
      catchError((err) => { this._creatingWallet.set(false); return throwError(() => err); })
    );
  }

  transfer(payload: TransferRequest): Observable<any> {
    const endpoint = this.TRANSFER_ENDPOINTS[payload.type];
    this._transferLoading.set(true);
    return this.http.post(`${this.API}/${endpoint}`, payload).pipe(
      tap(() => { this._transferLoading.set(false); this.loadWallets(); }),
      catchError((err) => { this._transferLoading.set(false); return throwError(() => err); })
    );
  }

  clearData(): void {
    this._wallets.set([]);
    this._selectedWallet.set(null);
    this._transactions.set([]);
    this._loadingWallets.set(false);
    this._loadingTx.set(false);
    this._transferLoading.set(false);
    this._creatingWallet.set(false);
  }
}
