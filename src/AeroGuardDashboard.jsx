import React, { useState, useEffect } from "react";
import "./AeroGuardDashboard.css";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";

const zones = [
  { id: 1, name: "Zone A", lat: "25.59", lng: "85.13", pm10: 160, co: 32 },
  { id: 2, name: "Zone B", lat: "25.60", lng: "85.15", pm10: 110, co: 22 },
  { id: 3, name: "Zone C", lat: "25.61", lng: "85.17", pm10: 70, co: 10 },
  { id: 4, name: "Zone D", lat: "25.62", lng: "85.18", pm10: 90, co: 14 }
];

export default function AeroGuardDashboard() {

  const [zone, setZone] = useState(zones[0]);

  const [pm10, setPm10] = useState(zone.pm10);
  const [co, setCo] = useState(zone.co);

  const [mist, setMist] = useState(false);
  const [exhaust, setExhaust] = useState(false);

  const [chartData, setChartData] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    setPm10(zone.pm10);
    setCo(zone.co);
    setChartData([]);
  }, [zone]);

  useEffect(() => {

    const interval = setInterval(() => {

      setPm10(prevPm => {

        let newPm = prevPm;

        if (mist) newPm -= 2;
        if (newPm < 20) newPm = 20;

        setCo(prevCo => {

          let newCo = prevCo;

          if (exhaust) newCo -= 1;
          if (newCo < 5) newCo = 5;

          setChartData(prev => [
            ...prev.slice(-30),
            {
              time: new Date().toLocaleTimeString(),
              pm10: newPm,
              co: newCo
            }
          ]);

          return newCo;

        });

        return newPm;

      });

    }, 1500);

    return () => clearInterval(interval);

  }, [mist, exhaust]);

  const getStatus = () => {
    if (pm10 > 130 || co > 25) return "danger";
    if (pm10 > 80 || co > 15) return "warning";
    return "safe";
  };

  const status = getStatus();

  const log = (msg) => {
    setLogs(prev => [
      `${new Date().toLocaleTimeString()} - ${msg}`,
      ...prev
    ]);
  };

  const toggleMist = () => {
    setMist(!mist);
    log(!mist ? "Mist System Activated" : "Mist System Stopped");
  };

  const toggleExhaust = () => {
    setExhaust(!exhaust);
    log(!exhaust ? "Exhaust Fan Activated" : "Exhaust Fan Stopped");
  };

  const barData = [
    { name: "PM10", value: pm10 },
    { name: "CO Gas", value: co }
  ];

  return (
    <div className="dashboard">

      {/* HEADER */}

      <div className="header">

        <h1>AeroGuard Mine Safety Dashboard</h1>

        <div className="status">
          <span className={`dot ${status}`}></span>
          Air Quality
        </div>

      </div>


      {/* ZONES */}

      <div className="zones">

        {zones.map((z) => (
          <div
            key={z.id}
            className={`zone ${zone.id === z.id ? "active" : ""}`}
            onClick={() => setZone(z)}
          >
            {z.name}
          </div>
        ))}

      </div>


      {/* GRID */}

      <div className="grid">

        {/* ROVER INFO */}

        <div className="card">

          <h3>Rover Information</h3>

          <h4>ID: AG-01</h4>
          <p>Status: Active</p>
          <p>Battery: 86%</p>
          <p>Zone: {zone.name}</p>
          <p>Latitude: {zone.lat}</p>
          <p>Longitude: {zone.lng}</p>

        </div>


        {/* SENSOR DATA */}

        <div className="card sensors">

          <h3>Sensor Data</h3>

          <div className="sensorValues">

            <div className="sensorBox">
              <span>PM10</span>
              <h2>{pm10}</h2>
            </div>

            <div className="sensorBox">
              <span>CO Gas</span>
              <h2>{co}</h2>
            </div>

          </div>


          {/* BAR GRAPH */}

          <ResponsiveContainer width="100%" height={180}>

            <BarChart data={barData}>

              <CartesianGrid stroke="#334155" />

              <XAxis dataKey="name" />

              <YAxis />

              <Tooltip />

              <Legend />

              <Bar
                dataKey="value"
                fill="#22c55e"
                radius={[4,4,0,0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>


        {/* CONTROLS */}

        <div className="card">

          <h3>Control Systems</h3>

          <button
            className={mist ? "on" : ""}
            onClick={toggleMist}
          >
            Mist System {mist ? "ON" : "OFF"}
          </button>

          <button
            className={exhaust ? "on" : ""}
            onClick={toggleExhaust}
          >
            Exhaust Fan {exhaust ? "ON" : "OFF"}
          </button>

        </div>


        {/* LIVE TREND GRAPH */}

        <div className="card graph">

          <h3>Live Sensor Trend</h3>

          <ResponsiveContainer width="100%" height={300}>

            <LineChart data={chartData}>

              <CartesianGrid stroke="#334155" />

              <XAxis dataKey="time" />

              <YAxis />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="pm10"
                stroke="#f97316"
                strokeWidth={3}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="co"
                stroke="#38bdf8"
                strokeWidth={3}
                dot={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>


        {/* ACTIVITY LOG */}

        <div className="card logs">

          <h3>System Activity</h3>

          <div className="logBox">

            {logs.map((l, i) => (
              <p key={i}>{l}</p>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}