import express from 'express';
import * as path from 'node:path';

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

// Serve the dashboard 
const distPath = path.join(import.meta.dirname, 'dashboard/dist/dashboard/browser');
app.use('/', express.static(distPath))

app.use((req, res, next) => {
  if (req.method !== 'GET' || !req.accepts('html')) return next();
  res.sendFile(path.join(distPath, 'index.html'));
});