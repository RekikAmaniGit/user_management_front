import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-search',
    templateUrl: './search.html',
    styleUrl: './search.css',
    standalone: true
})
export class Search {
  constructor(private router:Router){

  }

  doSearch(value: string) {
    console.log(`value=${value}`);
    this.router.navigateByUrl(`/search/${value}`);
  }

}
