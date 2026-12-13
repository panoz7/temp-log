// const express = require('express');
// const router = express.Router();
// const fs = require('fs/promises');
// require('dotenv').config();

import express from 'express';
const router = express.Router();
import * as fs from 'node:fs';
import 'dotenv/config'
import { DatabaseSync } from 'node:sqlite';
import regression from 'regression';

const db = new DatabaseSync('api/data.db');

const TEST_TOKEN = process.env.TEST_API_TOKEN;

function requireBearerToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || token !== TEST_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}


router.post('/', requireBearerToken, async (req, res) => {
    const body = req.body;

    let query = db.prepare('INSERT INTO temp_log (logged_at, temp, sensor_id) VALUES (?, ?, 1)');
    query.run(new Date().toISOString(), body.temp);
    
    res.send();
})

router.get('/log', async (req, res) => {   
    const includeHours = Number(req.query.hours || 24);

    // Get the time an hour ago
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - includeHours);

    let query = db.prepare('SELECT * from temp_log WHERE logged_at >= ?');
    const latestLog = query.all(startTime.toISOString());

    res.json(latestLog.map(entry => ({
        loggedAt: entry.logged_at,
        temp: entry.temp
    })));
})

router.get('/status', async (req, res) => {

    let query = db.prepare('SELECT * from temp_log ORDER BY id DESC LIMIT 1');
    const latestLog = query.get();
    const lastLogTime = new Date(latestLog.logged_at);

    // Get the time an hour ago
    const hourAgoDate = new Date(lastLogTime);
    hourAgoDate.setMinutes(lastLogTime.getMinutes() - 60);

    // Get the logs within the last hour
    query = db.prepare('SELECT * from temp_log WHERE logged_at >= ? AND logged_at <= ?');
    const previousHourLogs = query.all(hourAgoDate.toISOString(), lastLogTime.toISOString());


    // Reformat the logs into a format that we can do a regression on 
    const regressionSet = previousHourLogs.map(entry => {
        const timeDifference = (new Date(entry.logged_at) - new Date(previousHourLogs[0].logged_at)) / 1000 / 60 / 60;
        return [timeDifference, entry.temp]
    })

    const {equation} = regression.linear(regressionSet);
    
    const returnData = {
        temp: Math.round(latestLog.temp * 10)/10,
        lastLogTime: latestLog.logged_at,
        tempChangeRate: equation[0]
    }

    res.send(returnData)

})

export default router