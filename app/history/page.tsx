
"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download } from "lucide-react";

const historyData = [
  {
    timestamp: "2023-10-27 10:00:00",
    indoor_temp: 28,
    outdoor_temp: 33,
    supply_temp: 17,
    power: 410,
    health_score: 95,
    status: "Healthy",
  },
  {
    timestamp: "2023-10-27 10:05:00",
    indoor_temp: 28,
    outdoor_temp: 33,
    supply_temp: 18,
    power: 415,
    health_score: 94,
    status: "Healthy",
  },
  {
    timestamp: "2023-10-27 10:10:00",
    indoor_temp: 29,
    outdoor_temp: 34,
    supply_temp: 18,
    power: 425,
    health_score: 92,
    status: "Healthy",
  },
  {
    timestamp: "2023-10-27 10:15:00",
    indoor_temp: 29,
    outdoor_temp: 34,
    supply_temp: 19,
    power: 430,
    health_score: 88,
    status: "Warning",
  },
];

export default function HistoryPage() {
  const handleExport = () => {
    // Logic to export data to CSV
    console.log("Exporting data...");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">History</h1>
          <p className="text-muted-foreground">
            Browse and export historical sensor data.
          </p>
        </div>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground shadow-soft">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead className="text-right">Indoor Temp.</TableHead>
              <TableHead className="text-right">Outdoor Temp.</TableHead>
              <TableHead className="text-right">Supply Temp.</TableHead>
              <TableHead className="text-right">Power (W)</TableHead>
              <TableHead className="text-right">Health Score</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {historyData.map((row) => (
              <TableRow key={row.timestamp}>
                <TableCell className="font-medium">{row.timestamp}</TableCell>
                <TableCell className="text-right">{row.indoor_temp}°C</TableCell>
                <TableCell className="text-right">{row.outdoor_temp}°C</TableCell>
                <TableCell className="text-right">{row.supply_temp}°C</TableCell>
                <TableCell className="text-right">{row.power}</TableCell>
                <TableCell className="text-right">{row.health_score}</TableCell>
                <TableCell>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      row.status === "Healthy"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {row.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}