import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../services/user-service'; 
import { BehaviorSubject, concatMap, map, Observable, of, take } from 'rxjs';
import { UserUpdateRequest } from '../../common/UserUpdateRequest'; 
import { User } from '../../common/user'; 
import { PermissionModule } from '../../common/PermissionModule ';
import { NgIf, NgFor, NgClass, AsyncPipe, LowerCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { SelectModule } from 'primeng/select';

@Component({
    selector: 'app-user-edit',
    templateUrl: './user-edit.html',
    styleUrl: './user-edit.css',
    imports: [NgIf, FormsModule, NgFor, NgClass, AsyncPipe, LowerCasePipe,SelectModule],
    standalone: true
})
export class UserEdit implements OnInit {
  
  // CORRECTION: idUser est maintenant de type number | null pour correspondre à l'appel de service 
  // (si votre service attend un number), et il est initialisé à null.
  idUser: number | null = null; 
  user = new BehaviorSubject<UserUpdateRequest | null>(null);
  isFileSelected: boolean = false;
  gradesList: string[] = ['JUNIOR', 'SENIOR', 'MANAGER'];



  // Propriétés du formulaire (ngModel)
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  phoneNumber?: string;
  country?: string;
  position?: string;
  hireDate?: string;
  grade?: string;
  photoUrl?: string; 
  selectedFile: File | null = null; 
  photoPreviewUrl: string | null = null; 
  managerId?: number | null;
  isActive: boolean = false; 

  availableManagers: any[] = [];

  // Propriétés des rôles et permissions
  roles: string[] = []; 
  newRoleInput: string = '';
  
  availableRolesWithPermissions: PermissionModule[] = [
    { name: 'USER', permissions: ['CONSULTER_PROFIL', 'AJOUTER_FORMATION'] },
    { name: 'ADMIN', permissions: ['GERER_UTILISATEURS', 'MODIFIER_CONTENU', 'AJOUTER_FORMATION'] },
    { name: 'SUPER_ADMIN', permissions: ['GERER_UTILISATEURS', 'MODIFIER_CONTENU', 'GERER_ROLES', 'ACCES_SYSTEME', 'AJOUTER_FORMATION'] }
  ];

  availableRoleNames: string[] = this.availableRolesWithPermissions.map(r => r.name);
  
  currentSelectedRolePermissions: string[] = []; 
  selectedRoleForPermissions: string = this.availableRoleNames.length > 0 ? this.availableRoleNames[0] : 'Aucun';

  constructor(
    private activatedRoute: ActivatedRoute,
    private userService: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.availableManagers = [
      { id: 101, firstName: 'Alice', lastName: 'Dupont', username: 'alice.d', email: '', companyName: '', phoneNumber: '', country: '', position: 'Manager Principal', hireDate: '', grade: '', roles: [] },
      { id: 102, firstName: 'Bob', lastName: 'Martin', username: 'bob.m', email: '', companyName: '', phoneNumber: '', country: '', position: 'Chef d\'équipe', hireDate: '', grade: '', roles: [] },
    ];

    this.activatedRoute.paramMap.pipe().subscribe(params => {
      // CORRECTION: Conversion de string à number pour correspondre à l'appel de service 
      // (si votre service attend un number) et gestion du null/NaN.
      const idString = params.get('id');
      this.idUser = idString ? Number(idString) : null;
      if (this.idUser && !isNaN(this.idUser)) {
        
        // this.idUser est maintenant de type number
        this.userService.getUserById(this.idUser).subscribe({
          next: (data: User) => {
          
            const roleNames: string[] = Array.isArray(data.roles) 
              ? data.roles.map((role: any) => role.name || role) 
              : [];
            
            const userUpdateData: UserUpdateRequest = {
              username: data.username,
              email: data.email,
              firstName: data.firstName,
              lastName: data.lastName,
              companyName: data.companyName,
              phoneNumber: data.phoneNumber,
              country: data.country,
              position: data.position,
              hireDate: data.hireDate,
              grade: data.grade,
              photoUrl: data.photoUrl,
              roles: roleNames, 
              managerId: data.manager?.id,
              isActive: data.isActive ?? true 
            };

            this.user.next(userUpdateData);

            // Affectation des propriétés du composant (pour ngModel)
            this.username = userUpdateData.username;
            this.email = userUpdateData.email;
            this.firstName = userUpdateData.firstName;
            this.lastName = userUpdateData.lastName;
            this.companyName = userUpdateData.companyName;
            this.phoneNumber = userUpdateData.phoneNumber;
            this.country = userUpdateData.country;
            this.position = userUpdateData.position;
            this.hireDate = userUpdateData.hireDate;
            this.grade = userUpdateData.grade;
            this.photoUrl = userUpdateData.photoUrl; 
            this.photoPreviewUrl = null; 
            this.roles = roleNames;
            this.managerId = userUpdateData.managerId;
            this.isActive = userUpdateData.isActive ?? false;
            
            // Initialisation de la dropdown et des permissions
            if (this.availableRoleNames.length > 0) {
              this.newRoleInput = this.availableRoleNames[0];
              this.selectedRoleForPermissions = this.availableRoleNames[0];
              this.updateRolePermissionsDisplay(this.newRoleInput);
            }
          },
          error: (err) => {
            console.error('Erreur récupération utilisateur', err);
          }
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['users']); 
  }

  updateRolePermissionsDisplay(roleName: string | undefined): void {
    if (!roleName) {
      this.selectedRoleForPermissions = 'Aucun';
      this.currentSelectedRolePermissions = [];
      return;
    }
    this.selectedRoleForPermissions = roleName;
    const roleData = this.availableRolesWithPermissions.find(r => r.name === roleName);
    this.currentSelectedRolePermissions = roleData ? roleData.permissions : [];
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.isFileSelected = true;
      this.photoUrl = undefined;
      
      const reader = new FileReader();
      reader.onload = () => {
        this.photoPreviewUrl = reader.result as string;
        this.cdr.detectChanges(); 
      };
      reader.readAsDataURL(this.selectedFile);

    } else {
      this.selectedFile = null;
      this.isFileSelected = false;
      this.photoPreviewUrl = null; 
    }
  }

  addRole(event: Event | null): void {
    if (event) {
      event.preventDefault();
    }
    const newRole = this.newRoleInput.trim().toUpperCase();

    if (newRole && !this.roles.includes(newRole)) {
      this.roles = [...this.roles, newRole];
      this.newRoleInput = this.availableRoleNames.find(r => !this.roles.includes(r)) || '';
      this.updateRolePermissionsDisplay(this.newRoleInput || this.availableRoleNames[0]);
    }
  }

  removeRole(role: string): void {
    this.roles = this.roles.filter(r => r !== role);
    if (role === this.selectedRoleForPermissions) {
      this.newRoleInput = this.availableRoleNames.find(r => !this.roles.includes(r)) || this.availableRoleNames[0];
      this.updateRolePermissionsDisplay(this.newRoleInput);
    }
  }

  updateUser(): void { 
    let upload$: Observable<string | undefined>;
    
    // Le type de idUser est number | null, on le vérifie
    if (this.selectedFile && this.idUser !== null) { 
      upload$ = this.userService.uploadPhoto(this.idUser, this.selectedFile).pipe(
        map((response: any) => response.photoUrl)
      );
    } else {
      upload$ = of(this.photoUrl);
    }

    upload$.pipe(
      concatMap((newPhotoUrl: string | undefined) => { 
        if (newPhotoUrl) {
          this.photoUrl = newPhotoUrl.split('?')[0] + '?t=' + Date.now();
        } else {
          this.photoUrl = newPhotoUrl;
        }

        this.photoPreviewUrl = null; 

        const rolesArray = this.roles.filter(role => role.length > 0);
        
        const userUpdated: UserUpdateRequest = {
          username: this.username,
          email: this.email,
          firstName: this.firstName,
          lastName: this.lastName,
          companyName: this.companyName,
          phoneNumber: this.phoneNumber,
          country: this.country,
          position: this.position,
          hireDate: this.hireDate,
          grade: this.grade,
          photoUrl: this.photoUrl, 
          roles: rolesArray, 
          managerId: this.managerId,
          isActive: this.isActive 
        };

        if (this.idUser !== null) {
            return this.userService.updateUser(this.idUser, userUpdated);
        }
        return of(null);
      })
    ).subscribe({
      next: () => {
          console.log('Mise à jour réussie');
          this.selectedFile = null;
          this.router.navigate(['users']); 
      },
      error: (err: any) => {
          console.error('Erreur lors de la mise à jour de l\'utilisateur ' + this.idUser, err);
      }
    });
  }

  cancelFileSelection(): void {
    this.selectedFile = null;
    this.isFileSelected = false;
    this.photoPreviewUrl = this.photoUrl ?? null;
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getAvailableRoles(): string[] {
    return this.availableRoleNames.filter(roleName => !this.roles.includes(roleName));
  }

  /**
   * Méthode pour basculer explicitement le statut via un bouton (correspondant à l'image fournie).
   * @param targetStatus Le statut vers lequel on souhaite basculer (true pour ACTIF, false pour DÉSACTIVÉ).
   */
  toggleUserStatus(targetStatus: boolean): void {
      const action = targetStatus ? 'activer' : 'désactiver';

      if (this.idUser !== null && confirm(`Êtes-vous sûr de vouloir ${action} ce compte utilisateur ?`)) {
          // Dans un vrai scénario : appel de service
          // this.userService.updateUserStatus(this.idUser, targetStatus).subscribe({ ... });

          // Simulation de succès
          this.isActive = targetStatus; 
          console.log(`Statut de l'utilisateur ${this.idUser} changé à ${targetStatus ? 'ACTIF' : 'DÉSACTIVÉ'}`);
          alert(`Le compte a été ${action} avec succès.`);
      } 
      // Pas besoin de else, le modèle est seulement mis à jour après confirmation.
  }
}
