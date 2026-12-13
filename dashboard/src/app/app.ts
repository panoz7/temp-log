import { JsonPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { HighchartsChartComponent, ChartConstructorType } from 'highcharts-angular';


@Component({
  selector: 'app-root',
  imports: [HighchartsChartComponent, JsonPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('dashboard');
  http = inject(HttpClient);

  status = toSignal(this.http.get<any>('api/status'));
  log = toSignal(this.http.get<undefined>('api/log?hours=24'))

  chart = signal<Highcharts.Chart | undefined>(undefined);

  chartRange = [24, 12, 6, 2, 1];
  currentChartRange = signal<number>(this.chartRange[0])

  lastUpdated = computed(() => {
    const status = this.status();

    const lastLogTime = new Date(status.lastLogTime);
    const currentTime = new Date();

    const timeDifference = (currentTime.getTime() - lastLogTime.getTime()) / 1000;

    if (timeDifference < 60) {
      return `${Math.round(timeDifference)} seconds ago`
    }

    else {
      return `${ Math.round(timeDifference / 60)} minutes ago`
    }

  })

  chartOptions: Highcharts.Options = {
    chart : {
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
      },
    ],
    xAxis: {
      type: 'datetime',
      labels: {
        format: '{value: %H:%M}'
      }
    },
    yAxis: {
      minRange: 3,
      title: {
            text: undefined
        },
      labels: {
        format: '{value}°',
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
  }


  updateRange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.currentChartRange.set(Number(input.value));
  }

}
