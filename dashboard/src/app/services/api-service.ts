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
          temp: sensor.temp ? Math.round(sensor.temp * 10)/10 : undefined,
          loggedAt: sensor.logged_at ? new Date(sensor.logged_at) : undefined
        })))
      )
  }

  // loadSensorData(sensorId: number): Observable<any> {
    



  // }


  getTimeSinceString(startTime: Date, currentTime: Date) {


    const timeDifferenceSeconds = (currentTime.getTime() - startTime.getTime()) / 1000;

    if (timeDifferenceSeconds < 60) {
      return `${Math.round(timeDifferenceSeconds)} sec ago`
    }

    const timeDifferenceMinutes = timeDifferenceSeconds / 60;

    if (timeDifferenceMinutes < 60) {
      return `${Math.round(timeDifferenceMinutes)} min ago`
    }

    const timeDifferenceHours = timeDifferenceMinutes / 60;
    const timeDifferenceHoursRounded = Math.round(timeDifferenceHours);

    if (timeDifferenceHours < 24) {
      return `${timeDifferenceHoursRounded} hr${timeDifferenceHoursRounded == 1 ? '' : 's'} ago`
    } 

    const timeDifferenceDays = timeDifferenceHours / 24;
    const timeDifferenceDaysRounded = Math.round(timeDifferenceDays);

    return `${timeDifferenceDaysRounded} day${timeDifferenceDaysRounded ==1 ? '' : 's'} ago`
    
  }

}
