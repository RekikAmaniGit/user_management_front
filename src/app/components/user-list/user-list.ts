import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
// Assurez-vous que cette classe/interface User correspond à votre définition
import { User } from '../../common/user'; 
import { UserService } from '../../../services/user-service'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router'; // Pour les filtres de colonne

// PrimeNG Modules for Table CRUD
import { ConfirmationService, LazyLoadEvent, MessageService } from 'primeng/api'; 
import { Table, TableModule, TableLazyLoadEvent } from 'primeng/table'; 
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { RatingModule } from 'primeng/rating';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectButtonModule } from 'primeng/selectbutton';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { InputIconModule } from 'primeng/inputicon';
import { IconFieldModule } from 'primeng/iconfield';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { StyleClassModule } from 'primeng/styleclass';
import { TooltipModule } from 'primeng/tooltip'; // Ajouté pour pTooltip
import { DividerModule } from 'primeng/divider';
import { FileUploadModule } from 'primeng/fileupload';
import { SelectModule } from 'primeng/select';

// Colonnes pour p-table et export CSV
interface Column {
    field: string;
    header: string;
    customExportHeader?: string;
}

// Définition des types de gravité acceptés par p-tag
type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined;


@Component({
    selector: 'app-user-list',
    templateUrl: './user-list.html',
    styleUrl: './user-list.css',
    standalone: true,
    imports: [
        FormsModule,
        CommonModule,
        RouterModule,
        TableModule,
        ButtonModule,
        RippleModule,
        ToastModule,
        ToolbarModule,
        RatingModule,
        InputTextModule,
        TextareaModule,
        SelectButtonModule,
        RadioButtonModule,
        InputNumberModule,
        DialogModule,
        TagModule,
        InputIconModule,
        IconFieldModule,
        ConfirmDialogModule,
        StyleClassModule,
        TooltipModule, // Assurez-vous qu'il est importé ici
        DividerModule,
        FileUploadModule,
        SelectModule
        
    ],
    providers: [MessageService, ConfirmationService],
})
export class UserList implements OnInit {
    uploadedFiles: any[] = [];
    listUsers = signal<User[]>([]);

    userDialog: boolean = false;
    // Initialisation avec un objet vide de type User pour éviter les erreurs d'accès
    user: User = {
        isActive: false
    }; 
    note: number | undefined
    selectedUsers: User[] | null = null;
    submitted: boolean = false;

    // Statuses (grades)
    statuses!: any[];
    
    // Configuration de la table
    cols!: Column[];

    @ViewChild('dt') dt!: Table;

    // Propriétés de pagination
    searchMode = false;
    thePageNumber = 0; 
    thePageSize = 10; 
    theTotalElements = 0;
    
    constructor(
        private userService: UserService,
        private router: Router,
        private route: ActivatedRoute,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {}

    ngOnInit(): void {
        this.initTableColumnsAndStatuses();

        this.route.paramMap.subscribe(() => {
            // Vous pouvez commenter listUsersMethod() si vous utilisez lazy loading de PrimeNG seul
            // this.listUsersMethod(); 
        });
    }

    initTableColumnsAndStatuses() {
        this.statuses = [
            { label: 'JUNIOR', value: 'JUNIOR' },
            { label: 'SENIOR', value: 'SENIOR' },
            { label: 'MANAGER', value: 'MANAGER' },
        ];

        this.cols = [
            { field: 'id', header: 'ID', customExportHeader: 'User ID' },
            { field: 'username', header: 'Username' },
            { field: 'firstName', header: 'First Name' },
            { field: 'lastName', header: 'Last Name' },
            { field: 'email', header: 'Email' },
            { field: 'companyName', header: 'Company' },
            { field: 'position', header: 'Position' },
            { field: 'grade', header: 'Grade' },
            { field: 'isActive', header: 'Active' }, 
        ];
    }

    // --- Méthodes de chargement des données (inchangées) ---

    listUsersMethod() {
        const pageNumberToFetch = this.thePageNumber;

        this.searchMode = this.route.snapshot.paramMap.has('keyword');
        if (this.searchMode) {
            this.handleSearchUsers(pageNumberToFetch);
        } else {
            this.handleListUsers(pageNumberToFetch);
        }
    }

    handleListUsers(page: number) {
        this.userService
            .getUsersListPaginate(page, this.thePageSize)
            .subscribe({
                next: (data: any) => {
                    this.listUsers.set(data.content);
                    this.thePageNumber = data.pageable.pageNumber;
                    this.thePageSize = data.pageable.pageSize;
                    this.theTotalElements = data.totalElements;
                },
                error: (err) => {
                    console.error('Erreur récupération users', err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to load users.',
                        life: 3000
                    });
                },
            });
    }

    handleSearchUsers(page: number) {
        const currentKeyword: string = this.route.snapshot.paramMap.get('keyword')!;

        this.userService
            .searchUsersPaginate(page, this.thePageSize, currentKeyword)
            .subscribe({
                next: (data: any) => {
                    this.listUsers.set(data.content);
                    this.thePageNumber = data.pageable.pageNumber;
                    this.thePageSize = data.pageable.pageSize;
                    this.theTotalElements = data.totalElements;
                },
                error: (err) => {
                    console.error('Erreur recherche users', err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Failed to search users.',
                        life: 3000
                    });
                }
            });
    }

    // --- Méthodes de la p-table ---

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    // Utilisation de TableLazyLoadEvent
    onPageChange(event: TableLazyLoadEvent) { 
        const first: number = event.first ?? 0;
        const rows: number = event.rows ?? this.thePageSize;

        // Mise à jour de l'état de la pagination
        this.thePageNumber = Math.floor(first / rows);
        this.thePageSize = rows;

        // Rechargement des données
        this.listUsersMethod(); 
    }

    exportCSV() {
        this.dt.exportCSV();
    }
    
    // --- Méthodes CRUD (y compris l'initialisation de photoUrl) ---

    openNew() {
        // Initialiser TOUS les champs de l'objet User selon l'interface fournie
        // AJOUT : photoUrl est initialisé pour le nouvel utilisateur
        this.user = { 
            id: undefined, 
            username: '',
            email: '',
            password: '', 
            firstName: '', 
            lastName: '', 
            companyName: '', 
            phoneNumber: '', 
            country: '', 
            position: '', 
            hireDate: new Date().toISOString().slice(0, 10), 
            grade: this.statuses[0].value, 
            photoUrl: 'default-avatar.png', // Image par défaut
            roles: ['USER'],
            manager: undefined,
            isActive: true
        }; 
        this.submitted = false;
        this.userDialog = true;
    }

    editUser(user: User) {
        // S'assurer que photoUrl est toujours défini pour éviter des erreurs dans l'HTML
        this.user = JSON.parse(JSON.stringify(user));
        if (!this.user.photoUrl) {
            this.user.photoUrl = 'default-avatar.png';
        }
        this.userDialog = true;
    }

    hideDialog() {
        this.userDialog = false;
        this.submitted = false;
    }

    saveUser() {
        this.submitted = true;
        
        // Validation des champs requis
        if (this.user.firstName?.trim() && this.user.lastName?.trim() && this.user.email?.trim()) {
            let _users = this.listUsers();
            
            if (this.user.id) {
                // Logique de mise à jour (simulée)
                const index = this.findIndexById(this.user.id as number);
                if (index > -1) {
                    _users[index] = this.user;
                    this.listUsers.set([..._users]);
                    this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'User Updated', life: 3000 });
                }
            } else {
                // Logique de création (simulée)
                this.user.id = this.createId();
                this.listUsers.set([this.user, ..._users]);
                this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'User Created', life: 3000 });
            }

            this.userDialog = false;
            this.user = {} as User;
        } else {
             this.messageService.add({ severity: 'error', summary: 'Validation Error', detail: 'Required fields are missing.', life: 3000 });
        }
    }

    deleteUser(user: User) {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete ' + user.firstName + ' ' + user.lastName + '?',
            header: 'Confirm',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.listUsers.set(this.listUsers().filter((val) => val.id !== user.id));
                this.user = {} as User;
                this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'User Deleted', life: 3000 });
            }
        });
    }

    deleteSelectedUsers() {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete the selected users?',
            header: 'Confirm',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.listUsers.set(this.listUsers().filter((val) => !this.selectedUsers?.includes(val)));
                this.selectedUsers = null;
                this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Users Deleted', life: 3000 });
            }
        });
    }

    // --- Méthodes utilitaires (inchangées) ---

    getGrade(grade: string): TagSeverity {
        switch (grade) {
            case 'JUNIOR':
                return 'info';
            case 'SENIOR':
                return 'success';
            case 'MANAGER':
                return 'danger';
            default:
                return 'secondary'; 
        }
    }

    findIndexById(id: number): number {
        let index = -1;
        for (let i = 0; i < this.listUsers().length; i++) {
            if (this.listUsers()[i].id === id) {
                index = i;
                break;
            }
        }
        return index;
    }

    createId(): number {
        return Math.floor(Math.random() * 10000) + 1000;
    }

        onUpload(event: any) {
        for (const file of event.files) {
            this.uploadedFiles.push(file);
        }

        this.messageService.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded' });
    }
}