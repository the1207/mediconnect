import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminUserService } from '../../../services/admin-user.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="section-card">
      <h2>Changer le mot de passe</h2>

      <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
        <input type="password" formControlName="currentPassword" placeholder="Mot de passe actuel" />
        <input type="password" formControlName="newPassword" placeholder="Nouveau mot de passe" />
        <input type="password" formControlName="confirmPassword" placeholder="Confirmer le nouveau mot de passe" />
        <button type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
      </form>

      <p class="status success" *ngIf="message() && messageType() === 'success'">{{ message() }}</p>
      <p class="status error" *ngIf="message() && messageType() === 'error'">{{ message() }}</p>
    </section>
  `,
  styles: [
    `
      :host { display: block; padding: 20px; }
      .section-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 24px; box-shadow: 0 18px 40px rgba(15,23,42,.06); }
      h2 { margin-top: 0; }
      .form-grid { display: grid; gap: 16px; }
      input { width: 100%; padding: 12px 14px; border: 1px solid #cbd5e1; border-radius: 12px; }
      button { padding: 12px 18px; border: none; border-radius: 12px; background: #2563eb; color: white; cursor: pointer; }
      button:disabled { opacity: 0.7; cursor: not-allowed; }
      .status { margin-top: 16px; font-weight: 600; }
      .success { color: #166534; }
      .error { color: #991b1b; }
    `
  ]
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private adminUserService = inject(AdminUserService);
  private auth = inject(AuthService);

  loading = signal(false);
  message = signal('');
  messageType = signal<'success' | 'error'>('success');

  form = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, {
    validators: (control) => {
      const newPassword = control.get('newPassword')?.value;
      const confirmPassword = control.get('confirmPassword')?.value;
      return newPassword && confirmPassword && newPassword !== confirmPassword ? { mismatch: true } : null;
    }
  });

  submit() {
    if (this.form.invalid) {
      this.message.set('Veuillez remplir correctement tous les champs.');
      this.messageType.set('error');
      return;
    }

    const publicId = this.auth.publicId();
    if (!publicId) {
      this.message.set('Session invalide. Veuillez vous reconnecter.');
      this.messageType.set('error');
      return;
    }

    this.loading.set(true);
    this.message.set('');

    this.adminUserService.updatePassword(publicId, {
      currentPassword: this.form.value.currentPassword!,
      newPassword: this.form.value.newPassword!
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.message.set('Mot de passe modifié avec succès.');
        this.messageType.set('success');
        this.form.reset();
      },
      error: () => {
        this.loading.set(false);
        this.message.set('Le mot de passe actuel est incorrect ou la modification a échoué.');
        this.messageType.set('error');
      }
    });
  }
}
