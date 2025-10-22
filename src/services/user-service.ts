import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../app/common/user';
import { environment } from '../environments/environment';
// Importations de l'interface ajoutée
import { UserUpdateRequest } from '../app/common/UserUpdateRequest'; 
import { PhotoUploadResponse } from '../app/common/PhotoUploadResponse';

// Interface pour la réponse paginée
interface GetResponseUsers {
    _embedded: {
        users: User[];
    };
    page: {
        size: number;
        totalElements: number;
        totalPages: number;
        number: number;
    };
}

// L'interface PhotoUploadResponse est déjà fournie, mais je la remets ici pour l'exhaustivité
// export interface PhotoUploadResponse {
//     message: string;
//     photoUrl: string; 
// }


@Injectable({
    providedIn: 'root'
})
export class UserService {

    private baseUrl = environment.urlApi+'users';

    constructor(private httpClient: HttpClient) { }

    /**
     * Récupère une liste d'utilisateurs avec pagination.
     * @param page Le numéro de la page (commence à 0).
     * @param pageSize Le nombre d'éléments par page.
     * @returns Un Observable de l'objet de réponse paginée.
     */
    getUsersListPaginate(page: number, pageSize: number): Observable<GetResponseUsers> {
        const searchUrl = `${this.baseUrl}?page=${page}&size=${pageSize}`;
        return this.httpClient.get<GetResponseUsers>(searchUrl);
    }

    /**
     * Cherche des utilisateurs par mot-clé avec pagination.
     * @param page Le numéro de la page (commence à 0).
     * @param pageSize Le nombre d'éléments par page.
     * @param keyword Le mot-clé pour la recherche.
     * @returns Un Observable de l'objet de réponse paginée.
     */
    searchUsersPaginate(page: number, pageSize: number, keyword: string): Observable<GetResponseUsers> {
        const searchUrl = `${this.baseUrl}/search/findByUsernameContaining?username=${keyword}&page=${page}&size=${pageSize}`;
        return this.httpClient.get<GetResponseUsers>(searchUrl);
    }

    getUserById(userId: number): Observable<User> {
        const userUrl = `${this.baseUrl}/${userId}`;
        return this.httpClient.get<User>(userUrl);
    }

    /**
     * Envoie le fichier image au backend pour stockage et récupération de l'URL publique.
     * @param file Le fichier image à télécharger (type File).
     * @returns Un Observable avec la réponse PhotoUploadResponse (contenant la photoUrl).
     */
    uploadPhoto(userId: number, file: File): Observable<PhotoUploadResponse> {
        const formData: FormData = new FormData();
        formData.append('file', file, file.name); 
        
        const uploadUrlWithId = `${this.baseUrl}/${userId}/photo`; 

        return this.httpClient.post<PhotoUploadResponse>(uploadUrlWithId, formData);
    }

    /**
     * Met à jour les informations textuelles/simples de l'utilisateur.
     * @param userId L'ID de l'utilisateur à mettre à jour.
     * @param userUpdated Les données de l'utilisateur à mettre à jour.
     * @returns Un Observable (généralement un PUT renvoie un 204 ou l'objet mis à jour).
     */
    updateUser(userId: number, userUpdated: UserUpdateRequest): Observable<any> {
        const userUrl = `${this.baseUrl}/${userId}`;
        console.log(`Sending PUT to ${userUrl} with data:`, userUpdated);
        return this.httpClient.put(userUrl, userUpdated);
    }
}