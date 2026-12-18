import { Routes } from '@angular/router';
import { Home } from './home/home';
import { SensorDetails } from './sensor-details/sensor-details';

export const routes: Routes = [
    {
        path: '',
        component: Home,
    },
    {
        path: 'sensor/:sensorId',
        component: SensorDetails,
    },
    {
        path: '**',
        redirectTo: '/'
    }
];
