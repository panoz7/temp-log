import { Component, inject, signal } from '@angular/core';
import { ApiService, Sensor } from '../services/api-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {

  apiService = inject(ApiService);
  sensors$ = signal<Sensor[]>([])


  ngOnInit() {

    // Load the list of sensors from the API
    this.apiService.loadSensors()
      .subscribe(sensors => this.sensors$.set(sensors))
  }

  getTimeSinceLastUpdate(lastLogTime?: Date): string {
    if (!lastLogTime) {
      return ""
    }

    return this.apiService.getTimeSinceString(lastLogTime, new Date())
  }


}
