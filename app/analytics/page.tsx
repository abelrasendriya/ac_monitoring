
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const analyticsData = {
  avg_indoor_temp: 28.5,
  avg_outdoor_temp: 33.2,
  avg_power: 418.5,
  total_energy: 150.2, // in kWh
  healthy_percentage: 92.5,
  warning_percentage: 7.5,
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Explore trends and statistics of your AC usage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Indoor Temp
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.avg_indoor_temp}°C</div>
            <p className="text-xs text-muted-foreground">
              Average over the last 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Outdoor Temp
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.avg_outdoor_temp}°C</div>
            <p className="text-xs text-muted-foreground">
              Average over the last 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Power</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.avg_power} W</div>
            <p className="text-xs text-muted-foreground">
              Average consumption rate
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Energy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.total_energy} kWh</div>
            <p className="text-xs text-muted-foreground">
              Consumed in the last 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Health Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold text-green-600">
              {analyticsData.healthy_percentage}% Healthy
            </div>
            <div className="text-lg font-semibold text-yellow-600">
              {analyticsData.warning_percentage}% Warning
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}