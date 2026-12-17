import { Injectable, signal } from '@angular/core';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, EmailAuthProvider, getAuth, GoogleAuthProvider,
  onAuthStateChanged, reauthenticateWithCredential, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, updatePassword,
  updateProfile, verifyBeforeUpdateEmail, type Auth, type User,
} from 'firebase/auth';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly app: FirebaseApp = initializeApp(environment.firebase);
  private readonly auth: Auth = getAuth(this.app);
  readonly user = signal<User | null>(null);
  readonly carregando = signal(true);
  private readonly pronto: Promise<User | null>;

  constructor() {
    this.auth.languageCode = 'pt-BR';
    this.pronto = new Promise((resolve) => {
      onAuthStateChanged(this.auth, (user) => {
        this.user.set(user);
        this.carregando.set(false);
        resolve(user);
      });
    });
  }
  /** Resolves once Firebase reports the initial auth state (route guard). */
  async aguardarUsuario(): Promise<User | null> {
    await this.pronto;
    return this.user();
  }
  get uid(): string | null { return this.user()?.uid ?? null; }
  get temSenha(): boolean {
    return !!this.user()?.providerData.some((p) => p.providerId === 'password');
  }
  async idToken(): Promise<string | null> {
    return (await this.aguardarUsuario())?.getIdToken() ?? null;
  }
  login(email: string, senha: string) { return signInWithEmailAndPassword(this.auth, email, senha); }
  cadastro(email: string, senha: string) { return createUserWithEmailAndPassword(this.auth, email, senha); }
  loginGoogle() { return signInWithPopup(this.auth, new GoogleAuthProvider()); }
  logout() { return signOut(this.auth); }
  resetSenha(email: string) { return sendPasswordResetEmail(this.auth, email); }
  async atualizarNome(nome: string): Promise<void> {
    const user = this.user(); if (!user) throw new Error('Não autenticado.');
    await updateProfile(user, { displayName: nome });
    this.user.set({ ...user, displayName: nome } as User);
  }
  private async reautenticar(senhaAtual: string): Promise<User> {
    const user = this.user();
    if (!user?.email) throw new Error('Não autenticado.');
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, senhaAtual));
    return user;
  }
  async alterarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
    await updatePassword(await this.reautenticar(senhaAtual), novaSenha);
  }
  async alterarEmail(senhaAtual: string, novoEmail: string): Promise<void> {
    await verifyBeforeUpdateEmail(await this.reautenticar(senhaAtual), novoEmail);
  }
}
