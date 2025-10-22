import { Component } from '@angular/core';
import { NgClass, NgIf, NgFor, LowerCasePipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-evaluation',
    templateUrl: './evaluation.html',
    styleUrl: './evaluation.css',
    imports: [NgClass, NgIf, NgFor, FormsModule, LowerCasePipe, DatePipe],
    standalone: true
})

export class Evaluation {
// Déclaration des structures de données


// Variables dans votre classe de composant
activeTab: 'history' | 'new' = 'history'; // Onglet actif par défaut

employeeEvaluations: Evaluation1[] = [
    // Données d'exemple (à remplacer par un appel de service)
    { id: 101, date: new Date('2024-06-15'), evaluatorName: 'Alice Dupont', overallScore: 4.2, status: 'Final' },
    { id: 102, date: new Date('2025-01-20'), evaluatorName: 'Bob Martin', overallScore: 3.8, status: 'Draft' },
];

evaluationCriteria: Criterion[] = [
    { id: 1, name: 'Compétences Techniques', score: 0, level: '1', comment: '' },
    { id: 2, name: 'Communication & Collaboration', score: 0, level: '1', comment: '' },
    { id: 3, name: 'Résolution de Problèmes', score: 0, level: '1', comment: '' },
    // Ajoutez d'autres critères pertinents
];

newEvaluation: any = {
    date: new Date().toISOString().substring(0, 10), // Date du jour
    period: 'Annuel',
    generalComment: '',
};

userHasPermissionToEvaluate: boolean = true; // Simuler la vérification de permission
// Retourne la classe CSS en fonction de la note (pour l'historique)
getScoreClass(score: number): string {
    if (score >= 4.5) return 'score-excellent';
    if (score >= 4.0) return 'score-good';
    if (score >= 3.0) return 'score-average';
    return 'score-poor';
}

// Vérifie si le formulaire de nouvelle évaluation est valide
isNewEvaluationValid(): boolean {
    const allCriteriaRated = this.evaluationCriteria.every(c => c.score > 0 && c.score <= 5);
    return allCriteriaRated && !!this.newEvaluation.date && !!this.newEvaluation.period;
}

// Soumission du formulaire
submitNewEvaluation() {
    // 1. Calculer la note globale
    const totalScore = this.evaluationCriteria.reduce((sum, c) => sum + c.score, 0);
    const overallScore = totalScore / this.evaluationCriteria.length;

    const evaluationData = {
        ...this.newEvaluation,
        criteria: this.evaluationCriteria.map(c => ({ id: c.id, score: c.score, comment: c.comment })),
        overallScore: overallScore.toFixed(1),
        evaluatorId: 1,
        employeeId: 1,
        status: 'Draft' // Toujours commencer par Brouillon
    };

    console.log('Soumission de l\'évaluation:', evaluationData);

    // 2. Appeler un service pour enregistrer (e.g., this.evaluationService.create(evaluationData).subscribe(...))

    // 3. Réinitialiser et revenir à l'historique après succès
    this.activeTab = 'history';
    // Mettre à jour employeeEvaluations (simulé ici)
    this.employeeEvaluations.push({
        id: Math.floor(Math.random() * 1000), 
        date: new Date(this.newEvaluation.date), 
        evaluatorName: 'Moi (Simulé)', 
        overallScore: parseFloat(overallScore.toFixed(1)), 
        status: 'Draft' 
    });
    
    // Réinitialiser les champs de la nouvelle évaluation
    this.newEvaluation = { date: new Date().toISOString().substring(0, 10), period: 'Annuel', generalComment: '' };
    this.evaluationCriteria.forEach(c => { c.score = 0; c.level = '1'; c.comment = ''; });
}

viewEvaluation(id: number) {
    // Logique pour afficher le détail de l'évaluation dans un modal ou une nouvelle page
    console.log('Voir l\'évaluation ID:', id);
}

deleteEvaluation(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette évaluation (Brouillon) ?')) {
        // Appeler le service de suppression
        this.employeeEvaluations = this.employeeEvaluations.filter(e => e.id !== id);
    }
}
}


interface Evaluation1 {
    id: number;
    date: Date;
    evaluatorName: string;
    overallScore: number; // Ex: 4.5
    status: 'Draft' | 'Final' | 'Reviewed'; // Brouillon, Final, Révisé
}

interface Criterion {
    id: number;
    name: string;
    score: number; // Note sur 5
    level: string; // Ex: '5'
    comment: string;
}