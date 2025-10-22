import { Component, OnInit } from '@angular/core';

import { Observable } from 'rxjs';
import { PermissionModule } from '../../common/PermissionModule ';
import { Role } from '../../common/role';
import { RoleService } from '../../../services/role-service';
import { NgIf, NgFor, AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-role-management',
    templateUrl: './role-management.html',
    styleUrl: './role-management.css',
    imports: [NgIf, NgFor, FormsModule, AsyncPipe],
    standalone: true
})
export class RoleManagement implements OnInit {

  roles$: Observable<Role[]> | null = null;
  permissionModules: PermissionModule[] = [];

  // État de la Modale/Panneau d'édition
  isEditPanelOpen: boolean = false;
  currentRole: Role | null = null;
  loading: boolean = true;
  saving: boolean = false;
  
  // Variables temporaires pour le formulaire d'édition
  tempRoleName: string = '';
  tempRoleDescription: string = '';
  tempPermissions: Set<string> = new Set(); // Utiliser un Set pour une gestion facile

  constructor(private roleService: RoleService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.roles$ = this.roleService.getAllRoles();
    this.roleService.getPermissionModules().subscribe(modules => {
      this.permissionModules = modules;
      this.loading = false;
    });
  }
  
  /** Ouvre le panneau d'édition en mode Création */
  createRole(): void {
    this.currentRole = { id: null, name: 'Nouveau Rôle', description: '', permissions: [] };
    this.tempRoleName = this.currentRole.name;
    this.tempRoleDescription = this.currentRole.description;
    this.tempPermissions = new Set<string>();
    this.isEditPanelOpen = true;
  }

  /** Ouvre le panneau d'édition pour un rôle existant */
  editRole(role: Role): void {
    this.currentRole = { ...role }; // Clone du rôle pour l'édition
    this.tempRoleName = role.name;
    this.tempRoleDescription = role.description;
    this.tempPermissions = new Set<string>(role.permissions);
    this.isEditPanelOpen = true;
  }

  /** Ferme le panneau d'édition */
  closeEditPanel(): void {
    this.isEditPanelOpen = false;
    this.currentRole = null;
  }

  /** Gère l'état de la checkbox pour une permission donnée */
  isPermissionChecked(permission: string): boolean {
    return this.tempPermissions.has(permission);
  }

  /** Ajoute/supprime une permission du Set temporaire */
  togglePermission(event: Event, permission: string): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      this.tempPermissions.add(permission);
    } else {
      this.tempPermissions.delete(permission);
    }
  }

  /** Gère l'état d'un module entier */
  isModuleChecked(modulePermissions: string[]): boolean {
    return modulePermissions.every(p => this.tempPermissions.has(p));
  }

  /** Gère l'état "Indéterminé" d'un module (quelques permissions cochées) */
  isModuleIndeterminate(modulePermissions: string[]): boolean {
    const checkedCount = modulePermissions.filter(p => this.tempPermissions.has(p)).length;
    return checkedCount > 0 && checkedCount < modulePermissions.length;
  }

  /** Coche/décoche toutes les permissions d'un module */
  toggleModule(event: Event, modulePermissions: string[]): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    modulePermissions.forEach(p => {
      if (isChecked) {
        this.tempPermissions.add(p);
      } else {
        this.tempPermissions.delete(p);
      }
    });
  }

  /** Sauvegarde le rôle (Création ou Mise à jour) */
  saveRole(): void {
    if (!this.currentRole || this.saving) return;

    this.saving = true;

    const roleToSave: Role = {
      ...this.currentRole,
      name: this.tempRoleName,
      description: this.tempRoleDescription,
      permissions: Array.from(this.tempPermissions)
    };

    this.roleService.saveRole(roleToSave).subscribe({
      next: (savedRole) => {
        alert(`${savedRole.name} a été enregistré avec succès.`);
        this.loadData(); // Recharger la liste
        this.closeEditPanel();
      },
      error: (err) => {
        console.error("Erreur lors de la sauvegarde:", err);
        alert("Erreur lors de la sauvegarde du rôle.");
      },
      complete: () => {
        this.saving = false;
      }
    });
  }

  /** Supprime un rôle (à implémenter avec une confirmation) */
  deleteRole(role: Role): void {
    if (role.id === null) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer le rôle "${role.name}" ?`)) {
        this.roleService.deleteRole(role.id).subscribe({
            next: () => {
                alert(`Le rôle "${role.name}" a été supprimé.`);
                this.loadData(); // Recharger la liste
            },
            error: (err) => {
                console.error("Erreur lors de la suppression:", err);
                alert("Erreur lors de la suppression du rôle.");
            }
        });
    }
  }
}