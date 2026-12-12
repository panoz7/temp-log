import express from 'express';

// Start the http server
const app = express();
global.port = 8004;
const server = app.listen(port, () => {
    console.log('Express Server Started')
})

app.use(express.json());

// Serve the api
import apiRouter from './api/api.js';
app.use('/api', apiRouter);

console.log(import.meta.dirname);

// Serve the dashboard 
app.use('/', express.static('dashboard/dist/dashboard/browser'))