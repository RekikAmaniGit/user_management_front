import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Role } from '../app/common/role';
import { PermissionModule } from '../app/common/PermissionModule ';
@Injectable({
  providedIn: 'root'
})
export class RoleService {

  // DONNÉES SIMULÉES (MOCK)
  private mockRoles: Role[] = [
    { id: 1, name: 'Administrateur', description: 'Accès complet au système.', permissions: ['user:read', 'user:write', 'report:view', 'config:manage'] },
    { id: 2, name: 'Manager', description: 'Peut lire les données et gérer son équipe.', permissions: ['user:read', 'report:view'] },
    { id: 3, name: 'Employé', description: 'Accès limité aux fonctions de base.', permissions: ['user:read_self'] }
  ];

  private allPermissionModules: PermissionModule[] = [
    { name: 'Utilisateurs', permissions: ['user:read', 'user:write', 'user:delete', 'user:update'] },
    { name: 'Rapports', permissions: ['report:view', 'report:export', 'report:view_confidential'] },
    { name: 'Configuration', permissions: ['config:manage', 'config:view'] },
  ];

  constructor() { }

  // --- API SIMULÉE ---

  getAllRoles(): Observable<Role[]> {
    // Simule un appel HTTP
    return of(this.mockRoles).pipe(delay(200));
  }

  getPermissionModules(): Observable<PermissionModule[]> {
    // Simule le chargement des permissions disponibles
    return of(this.allPermissionModules).pipe(delay(200));
  }

  saveRole(role: Role): Observable<Role> {
    // Simule la sauvegarde (mise à jour ou création)
    console.log('Sauvegarde du rôle:', role);
    if (role.id === null) {
      // Création
      const newId = Math.max(...this.mockRoles.map(r => r.id || 0)) + 1;
      const newRole = { ...role, id: newId };
      this.mockRoles.push(newRole);
      return of(newRole).pipe(delay(500));
    } else {
      // Mise à jour
      const index = this.mockRoles.findIndex(r => r.id === role.id);
      if (index > -1) {
        this.mockRoles[index] = role;
        return of(role).pipe(delay(500));
      }
      // En cas d'erreur
      return of(null as any).pipe(delay(500));
    }
  }

  deleteRole(id: number): Observable<boolean> {
    // Simule la suppression
    const initialLength = this.mockRoles.length;
    this.mockRoles = this.mockRoles.filter(r => r.id !== id);
    return of(this.mockRoles.length < initialLength).pipe(delay(500));
  }
}