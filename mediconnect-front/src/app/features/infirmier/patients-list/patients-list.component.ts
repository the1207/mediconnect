import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PatientService } from '../../../services/patient.service';
import { Patient } from '../../../models/mediconnect.models';

@Component({
  selector: 'app-patients-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="page-shell">
      <div class="header-row">
        <h2>Liste patients</h2>
        <a routerLink="/infirmier/patient-create">+ Créer un patient</a>
      </div>

      <div class="status-box" *ngIf="message()" [ngClass]="messageType()">{{ message() }}</div>

      <div class="controls-panel">
        <div class="alpha-filter">
          <label for="initialFilter">Filtrer :</label>
          <select id="initialFilter" (change)="onSelect($event)" [value]="selectedLetter() ?? ''">
            <option value="">Tous</option>
            <option *ngFor="let l of letters" [value]="l">{{ l }}</option>
          </select>
        </div>
        <div class="search-bar">
          <input [(ngModel)]="query" placeholder="Rechercher par nom" />
          <button (click)="search()">Rechercher</button>
          <button class="secondary" (click)="chargerTous()">Voir tous</button>
        </div>
      </div>

      <ul>
        <li *ngFor="let patient of filteredPatients()">
          <strong>{{ patient.nom }} {{ patient.prenom }}</strong>
          <div>
            <span>{{ patient.dateNaissance }}</span>
            <span>{{ patient.sexe }}</span>
          </div>

          <div class="crud-actions">
            <a [routerLink]="['/infirmier/patient-edit', patient.id]">Modifier</a>
            <button type="button" (click)="voirDetails(patient)">Afficher</button>
            <button type="button" class="danger" (click)="supprimer(patient)">Supprimer</button>
          </div>

          <div class="gerer-actions">
            <span class="gerer-label">Gérer :</span>
            <a [routerLink]="['/infirmier/constantes', patient.id]">Ajouter constantes</a>
            <a [routerLink]="['/infirmier/choix-medecin', patient.id]">Nouvelle consultation</a>
          </div>
        </li>
        <li *ngIf="!patients().length">Aucun patient trouvé.</li>
      </ul>

      <div class="detail-panel" *ngIf="selectedPatient() as p">
        <h3>Fiche de {{ p.nom }} {{ p.prenom }}</h3>
        <p><strong>Contact :</strong> {{ p.contact }}</p>
        <p><strong>Allergies :</strong> {{ p.allergies || 'Aucune' }}</p>
        <p><strong>Antécédents :</strong> {{ p.antecedents || 'Aucun' }}</p>
        <p><strong>Groupe sanguin :</strong> {{ p.groupeSanguin || 'Non renseigné' }}</p>
        <button type="button" (click)="selectedPatient.set(null)">Fermer</button>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display:block; padding:20px; color:#111827; font-family: Inter, system-ui, sans-serif; }
      .page-shell { display:grid; gap:18px; }
      .header-row { display:flex; justify-content:space-between; align-items:center; }
      .header-row h2 { margin:0; font-size:1.8rem; }
      .header-row a { padding:10px 14px; background:#2563eb; color:white; border-radius:8px; text-decoration:none; }
      .status-box { padding:12px 14px; border-radius:10px; font-weight:600; }
      .status-box.success { background:#dcfce7; color:#166534; }
      .status-box.error { background:#fee2e2; color:#991b1b; }
      .controls-panel { background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:18px; box-shadow:0 18px 40px rgba(15,23,42,.06); }
      .search-bar { display:flex; gap:12px; margin-top:14px; flex-wrap:wrap; }
      .alpha-filter { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
      .alpha-filter label { font-weight:600; color:#334155; }
      .alpha-filter select { padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; background:#f8fafc; }
      input { flex:1; min-width:220px; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; }
      button { padding:10px 14px; border:none; border-radius:10px; background:#2563eb; color:white; cursor:pointer; }
      button.secondary { background:#e2e8f0; color:#0f172a; }
      button.danger { background:#dc2626; }
      ul { list-style:none; padding:0; margin:0; display:grid; gap:12px; }
      li { padding:16px; border:1px solid #e2e8f0; border-radius:16px; background:#ffffff; box-shadow:0 12px 28px rgba(15,23,42,.04); }
      .crud-actions { margin-top:10px; display:flex; gap:10px; flex-wrap:wrap; }
      .crud-actions a { color:#2563eb; font-weight:600; text-decoration:none; }
      .gerer-actions { margin-top:10px; padding-top:10px; border-top:1px dashed #cbd5e1; display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
      .gerer-label { font-weight:700; color:#0f172a; }
      .gerer-actions a { color:#166534; text-decoration:none; font-weight:600; }
      .detail-panel { padding:18px; border:1px solid #e2e8f0; border-radius:16px; background:#f8fafc; }
    `
  ]
})
export class PatientsListComponent {
  private patientService = inject(PatientService);

  patients = signal<Patient[]>([]);
  selectedPatient = signal<Patient | null>(null);
  query = '';
  letters = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
  selectedLetter = signal<string | null>(null);
  message = signal('');
  messageType = signal<'success' | 'error'>('success');

  constructor() {
    this.chargerTous();
  }

  chargerTous() {
    this.patientService.rechercher('').subscribe(list => {
      const sorted = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
      this.patients.set(sorted);
    });
  }

  search() {
    this.patientService.rechercher(this.query).subscribe(list => {
      const sorted = [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
      this.patients.set(sorted);
    });
  }

  setFilter(letter: string | null) {
    this.selectedLetter.set(letter);
  }

  onSelect(event: Event) {
    const v = (event.target as HTMLSelectElement).value;
    this.setFilter(v === '' ? null : v);
  }

  filteredPatients() {
    const letter = this.selectedLetter();
    const all = [...this.patients()].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
    if (!letter) return all;
    const lower = letter.toLowerCase();
    return all.filter(p => (p.nom || '').toLowerCase().startsWith(lower));
  }

  voirDetails(patient: Patient) {
    this.patientService.getById(patient.id!).subscribe(p => this.selectedPatient.set(p));
  }

  supprimer(patient: Patient) {
    if (!confirm(`Supprimer la fiche de ${patient.nom} ${patient.prenom} ?`)) return;
    this.patientService.delete(patient.id!).subscribe({
      next: () => {
        this.message.set('Patient supprimé avec succès.');
        this.messageType.set('success');
        this.chargerTous();
      },
      error: () => {
        this.message.set('Impossible de supprimer ce patient.');
        this.messageType.set('error');
      }
    });
  }
}
