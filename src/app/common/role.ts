export interface Role {
id: number | null; // Utilisez 'null' pour la création
  name: string;
  description: string;
  permissions: string[];
}