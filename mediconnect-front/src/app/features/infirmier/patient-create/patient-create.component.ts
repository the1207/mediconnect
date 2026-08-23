import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../../services/patient.service';

@Component({
  selector: 'app-patient-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h2>{{ editingId() ? 'Modifier la fiche patient' : 'Nouvelle fiche patient' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="nom" placeholder="Nom" />
      <input formControlName="prenom" placeholder="Prénom" />
      <input formControlName="dateNaissance" type="date" />
      <select formControlName="sexe">
        <option value="M">M</option>
        <option value="F">F</option>
      </select>
      <input formControlName="contact" placeholder="Contact" />
      <textarea formControlName="allergies" placeholder="Allergies"></textarea>
      <textarea formControlName="antecedents" placeholder="Antécédents"></textarea>
      <input formControlName="groupeSanguin" placeholder="Groupe sanguin" />

      <p class="message success" *ngIf="message() && messageType() === 'success'">{{ message() }}</p>
      <p class="message erreur" *ngIf="message() && messageType() === 'error'">{{ message() }}</p>
      <p class="message info" *ngIf="message() && messageType() === 'info'">{{ message() }}</p>

      <button type="submit" [disabled]="form.invalid || loading()">
        {{ loading() ? (editingId() ? 'Enregistrement...' : 'Création...') : (editingId() ? 'Enregistrer les modifications' : 'Créer la fiche et continuer') }}
      </button>
    </form>
  `,
  styles: [`.erreur { color: red; } .success { color: green; } .info { color: #2563eb; } .message { margin: 12px 0; font-weight: 600; } input, select, textarea { display: block; width: 100%; margin-bottom: 12px; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; } button { padding: 12px 18px; border: none; border-radius: 8px; background: #2563eb; color: white; cursor: pointer; }`]
})
export class PatientCreateComponent {
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  erreur = signal('');
  message = signal('');
  messageType = signal<'success' | 'error' | 'info'>('info');
  editingId = signal<number | null>(null);

  form = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNaissance: ['', Validators.required],
    sexe: ['M', Validators.required],
    contact: ['', Validators.required],
    allergies: [''],
    antecedents: [''],
    groupeSanguin: ['']
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editingId.set(Number(id));
      this.patientService.getById(Number(id)).subscribe(p => {
        this.form.patchValue({
          nom: p.nom,
          prenom: p.prenom,
          dateNaissance: (p.dateNaissance || '').toString().substring(0, 10),
          sexe: p.sexe,
          contact: p.contact,
          allergies: p.allergies || '',
          antecedents: p.antecedents || '',
          groupeSanguin: p.groupeSanguin || ''
        });
      });
    }
  }

  submit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.erreur.set('');
    this.message.set(this.editingId() ? 'Enregistrement du patient en cours...' : 'Création du patient en cours...');
    this.messageType.set('info');

    if (this.editingId()) {
      this.patientService.update(this.editingId()!, this.form.value as any).subscribe({
        next: () => {
          this.loading.set(false);
          this.message.set('Fiche patient modifiée avec succès.');
          this.messageType.set('success');
          this.router.navigate(['/infirmier/historique']);
        },
        error: () => {
          this.loading.set(false);
          this.message.set('Erreur lors de la modification du patient.');
          this.messageType.set('error');
        }
      });
      return;
    }

    this.patientService.create(this.form.value as any).subscribe({
      next: (patient) => {
        this.loading.set(false);
        this.message.set('Patient créé avec succès !');
        this.messageType.set('success');
        this.router.navigate(['/infirmier/constantes', patient.id]);
      },
      error: () => {
        this.loading.set(false);
        this.erreur.set('Erreur lors de la création du patient.');
        this.message.set('Erreur lors de la création du patient.');
        this.messageType.set('error');
      }
    });
  }
}
