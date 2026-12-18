import { JsonPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { HighchartsChartComponent, ChartConstructorType } from 'highcharts-angular';
import { ApiService, Sensor } from '../services/api-service';

@Component({
  selector: 'app-sensor-details',
  imports: [HighchartsChartComponent, RouterLink],
  templateUrl: './sensor-details.html',
  styleUrl: './sensor-details.scss',
})
export class SensorDetails {

protected readonly title = signal('dashboard');
  http = inject(HttpClient);
  apiService = inject(ApiService);
  router = inject(Router);

  status = signal<any | undefined>(undefined)
  log = signal<any | undefined>(undefined)

  chart = signal<Highcharts.Chart | undefined>(undefined);

  chartRange = [24, 12, 6, 2, 1];
  currentChartRange = signal<number>(this.chartRange[0])

  sensorId = input.required<number>()

  sensors$ = signal<Sensor[]>([])


  getApiData():void {


    if (this.sensorId()) {
      console.log('loading data', this.sensorId())

      this.http.get<any>(`api/status/${this.sensorId()}`).subscribe(data => {
        this.status.set(data);
      });

      this.http.get<undefined>(`api/log/${this.sensorId()}?hours=24`).subscribe(data => {
        this.log.set(data);
      })
    }




  }


  lastUpdated = computed(() => {
    const status = this.status();

    const lastLogTime = new Date(status.lastLogTime);
    const currentTime = new Date();

    const timeDifferenceSeconds = (currentTime.getTime() - lastLogTime.getTime()) / 1000;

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
    

  })

  chartOptions: Highcharts.Options = {
    chart : {
      backgroundColor: 'transparent',
      spacing: [5, 0, 0, 0],
      style: {
            fontFamily: 'Courier New',
            color: 'var(--font-color)',

        }
      // width: 200
    },
    title: {
      text: undefined,
    },
    series: [
      {
        data: [],
        type: 'line',
        showInLegend: false,
        color: 'var(--font-color)'
      },
    ],
    xAxis: {
      type: 'datetime',
      lineColor: 'var(--font-color)',
      tickColor: 'var(--font-color)',
      labels: {
        format: '{value: %H:%M}',
        style: {
          color: 'var(--font-color)'
        }
      }
    },
    yAxis: {
      minRange: 3,
      gridLineDashStyle: 'Dot',
      gridLineWidth: 1,
      gridLineColor: 'var(--font-color)',
      title: {
            text: undefined
        },
      labels: {
        format: '{value}°',
        style: {
          color: 'var(--font-color)'
        }
      }
    },
    time: {
      timezone: undefined // Uses the browser's local timezone
    },
        credits: {
          enabled: false
        }
    
  };
  
  constructor() {

    effect(() => {
      this.sensorId();
      this.getApiData();
    })

    effect(() => {
      const chart = this.chart();
      const log = this.log();
      const range = this.currentChartRange();

      if (chart && log) {

        // Current time
        const startTime = new Date();
        startTime.setHours(startTime.getHours() - range);

        const data = (log as Array<any>)
          .filter(entry => entry.loggedAt >= startTime.toISOString())
          .map(entry => [entry.loggedAt, entry.temp])


        chart.series[0].setData(data, true)

        chart.xAxis[0].update({
          max: (new Date()).toISOString(),
          min: startTime.toISOString()
        })


        // chart.xAxis[0].max = (new Date()).toISOString();
      
        // chart.xAxis[0].addPlotLine({
        //   id: 'dynamic-line',
        //   color: '#999',
        //   width: 1,
        //   value: (log as Array<any>)[20].loggedAt,
        //   label: {
        //     text: "&#9790;",
        //     rotation: 0,
        //     x: -2,
        //     y: -2,
        //     style: {
        //       "color": "#999"
        //     }
        //   }
        // });
      
      }
    })
  }





  ngOnInit() {

    // Load the list of sensors from the API
    this.apiService.loadSensors()
      .subscribe(sensors => this.sensors$.set(sensors))

    // this.getApiData();

    // Refresh the data every minute
    setInterval(() => {
      this.getApiData();
    }, 60000)
  }


  updateRange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.currentChartRange.set(Number(input.value));
  }

  changeSensor(event: Event) {
    const input = event.target as HTMLSelectElement;
    this.router.navigate(['sensor', input.value])
  }


}
