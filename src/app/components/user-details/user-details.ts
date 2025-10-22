import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user-service';
import { ActivatedRoute } from '@angular/router';
import { User } from '../../common/user';
import { BehaviorSubject } from 'rxjs';
import { Location, NgIf, AsyncPipe, DatePipe } from '@angular/common'; 

@Component({
    selector: 'app-user-details',
    templateUrl: './user-details.html',
    styleUrl: './user-details.css',
    imports: [NgIf, AsyncPipe, DatePipe],
    standalone: true
})
export class UserDetails  implements OnInit {

  user = new BehaviorSubject<User | null>(null);
 constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(() => {
      this.handleUserDetails();
    });
  }

  handleUserDetails(): void {

    const theUserId: number = +this.route.snapshot.paramMap.get('id')!;
    console.log("theUserId",theUserId);
    this.userService.getUserById(theUserId).subscribe({
      next: (data: any) => {
        this.user.next(data);

      },
      error: (err) => {
        console.error('Erreur récupération users', err);

      }
    });
  }

goBack(): void {
    this.location.back();
  }
}
