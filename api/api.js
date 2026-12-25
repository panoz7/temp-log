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

function addSensor(mac_address) {
    try {
        // Start a new transaction
        db.exec('BEGIN');

        // Add the sensor
        const insertQuery = db.prepare(`INSERT INTO sensors (mac_address) VALUES (?);`);
        const insert = insertQuery.run(mac_address);


        // Use its ID to populate a default name
        const sensorId = insert.lastInsertRowid;
        const updateQuery = db.prepare('UPDATE sensors SET name = ? WHERE id = ?')
        updateQuery.run(`Sensor ${sensorId}`, sensorId)

        // Complete the transaction
        db.exec("COMMIT");

        return sensorId

    } catch(e) {
        console.log(e);
        db.exec("ROLLBACK");
        return null;
    }
}

router.post('/', requireBearerToken, async (req, res) => {
    const body = req.body;

    // Get the device's id using the mac address which is sent as the device property
    let sensorQuery = db.prepare('SELECT * from sensors WHERE mac_address = ?');
    let sensorData = sensorQuery.get(body.device);

    console.log(body);

    // Grab the sensor id (add the sensor if it doesn't exist already in the db)
    const sensorId = sensorData ? sensorData.id : addSensor(body.device);

    if (sensorId) {
        // Use the sensor id to log the temp
        let query = db.prepare(`INSERT INTO temp_log 
            (logged_at, temp, sensor_id, uptime_ms, rssi, reset_reason) 
            VALUES (?, ?, ?, ?, ?, ?)`);
        query.run(
            new Date().toISOString(), 
            body.temp, 
            sensorId, 
            body.uptime_ms | null, 
            body.rssi | null, 
            body.reset_reason |null
        );

        console.log(`logged - device: ${sensorId}, temp: ${body.temp}, uptime_ms: ${body.uptime_ms}, rssi: ${body.rssi}, reset_reason: ${body.reset_reason}`)

        res.send();
    }

})

router.get('/sensors', async (req, res) => {

    let query = db.prepare(`
        SELECT s.*, l.temp, l.logged_at from sensors as s
        LEFT JOIN temp_log as l 
        ON l.id = (
            SELECT l2.id
            FROM temp_log as l2
            WHERE l2.sensor_id = s.id
            ORDER BY l2.id DESC
            LIMIT 1
        )
    `)
    const sensors = query.all();

    res.send(sensors);

})

router.get('/log/:sensorId', async (req, res) => {   
    const includeHours = Number(req.query.hours || 24);
    const sensorId = req.params.sensorId

    // Get the time an hour ago
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - includeHours);

    let query = db.prepare('SELECT * from temp_log WHERE logged_at >= ? AND sensor_id = ?');
    const latestLog = query.all(startTime.toISOString(), sensorId);

    res.json(latestLog.map(entry => ({
        loggedAt: entry.logged_at,
        temp: entry.temp,
        rssi: entry.rssi,
        uptime: entry.uptime_ms,
        resetReason: entry.reset_reason
    })));
})

router.get('/status/:sensorId', async (req, res) => {
    const sensorId = req.params.sensorId

    let query = db.prepare('SELECT * FROM sensors WHERE id = ? LIMIT 1');
    const sensorInfo = query.get(sensorId);

    // If that sensor doesn't exist, return a 404
    if (!sensorInfo) {
        res.status(404);
        res.json({
            error: `No sensor with id ${sensorId} found`
        })
        return;
    }

    query = db.prepare('SELECT * from temp_log WHERE sensor_id = ? ORDER BY id DESC LIMIT 1');
    const latestLog = query.get(sensorId);

    // If there isn't any logs for that sensor return a 404
    if (!latestLog) {
        res.status(404);
        res.json({
            error: `No data found for sensor ${sensorId}`
        })
        return;
    }

    // Get the time of the last log
    const lastLogTime = new Date(latestLog.logged_at);

    // Get the time an hour before that
    const hourAgoDate = new Date(lastLogTime);
    hourAgoDate.setMinutes(lastLogTime.getMinutes() - 60);

    // Get the logs within that time frame
    query = db.prepare('SELECT * from temp_log WHERE logged_at >= ? AND logged_at <= ? AND sensor_id = ?');
    const previousHourLogs = query.all(hourAgoDate.toISOString(), lastLogTime.toISOString(), sensorId);

    // Reformat the logs into a format that we can do a regression on 
    const regressionSet = previousHourLogs.map(entry => {
        const timeDifference = (new Date(entry.logged_at) - new Date(previousHourLogs[0].logged_at)) / 1000 / 60 / 60;
        return [timeDifference, entry.temp]
    })

    const {equation} = regression.linear(regressionSet);
    
    const returnData = {
        sensorName: sensorInfo.name,
        temp: Math.round(latestLog.temp * 10)/10,
        lastLogTime: latestLog.logged_at,
        tempChangeRate: equation[0]
    }

    res.send(returnData)

})

export default router