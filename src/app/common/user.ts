export class User {
  constructor(
    public id?: number,
    public username?: string,
    public email?: string,
    public password?: string,
    public firstName?: string,
    public lastName?: string,
    public companyName?: string,
    public phoneNumber?: string,
    public country?: string,
    public position?: string,
    public hireDate?: string,
    public grade?: string,
    public photoUrl?: string,
    public roles?: string[],
    public manager?: User,
    // CORRECTION/AJOUT: isActive doit être une propriété
    public isActive: boolean = true
  ) {}
}