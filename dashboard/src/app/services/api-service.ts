import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';


export interface ApiSensor {
  id: number,
  mac_address: string,
  name: string,
  temp?: number,
  logged_at?: string
}

export interface Sensor {
  id: number,
  macAddress: string,
  name: string,
  temp?: number,
  loggedAt?: Date
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {

  http = inject(HttpClient);

  loadSensors(): Observable<Sensor[]> {
    return this.http.get<ApiSensor[]>('api/sensors')
      .pipe(
        map((sensors) => sensors.map((sensor): Sensor => ({
          id: sensor.id,
          macAddress: sensor.mac_address,
          name: sensor.name,
          temp: sensor.temp,
          loggedAt: sensor.logged_at ? new Date(sensor.logged_at) : undefined
        })))
      )
  }


}
