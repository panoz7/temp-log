import { JsonPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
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

  status = toSignal(this.http.get<undefined>('/api/status'));
  log = toSignal(this.http.get<undefined>('/api/log?hours='))

  chart = signal<Highcharts.Chart | undefined>(undefined);

  chartOptions: Highcharts.Options = {
    series: [
      {
        data: [],
        type: 'line',
      },
    ],
    xAxis: {
      type: 'datetime'
    },
    time: {
    timezone: undefined // Uses the browser's local timezone
  },
  };
  
  constructor() {
    effect(() => {
      const chart = this.chart();
      const log = this.log();

      if (chart && log) {
        chart.series[0].setData((log as Array<any>).map(entry => [entry.loggedAt, entry.temp]), true)
      }
    })
  }





  ngOnInit() {
  }


}
