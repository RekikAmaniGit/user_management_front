export class UserUpdateRequest {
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
  roles?: any;
  managerId?: number | null;
  isActive?: boolean; 
}