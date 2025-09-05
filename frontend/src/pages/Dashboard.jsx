import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale
);
import Particles from '../components/Particles';
import FloatingNavFab from "../components/FloatingNavFab";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    to: new Date().toISOString().split('T')[0], // Today
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const response = await axiosInstance.get('http://localhost:5000/api/dashboard/summary', {
        params: {
          from: dateRange.from,
          to: dateRange.to,
          tz: timezone
        }
      });
      
      setDashboardData(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Configuration for the daily ticket charts
  const dailyChartData = dashboardData?.daily ? {
    labels: dashboardData.daily.map(day => day.date),
    datasets: [
      {
        label: 'Created Tickets',
        data: dashboardData.daily.map(day => day.created),
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
      {
        label: 'Closed Tickets',
        data: dashboardData.daily.map(day => day.closed),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
      }
    ],
  } : null;

  // Configuration for priority distribution chart
  const priorityChartData = dashboardData?.byPriority ? {
    labels: dashboardData.byPriority.map(item => item.priority),
    datasets: [
      {
        label: 'Tickets by Priority',
        data: dashboardData.byPriority.map(item => item.count),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(255, 159, 64, 0.7)',
          'rgba(255, 205, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
        ],
        borderColor: [
          'rgb(255, 99, 132)',
          'rgb(255, 159, 64)',
          'rgb(255, 205, 86)',
          'rgb(75, 192, 192)',
        ],
        borderWidth: 1,
      }
    ]
  } : null;

  // Configuration for department distribution chart
  const departmentChartData = dashboardData?.byDepartment ? {
    labels: dashboardData.byDepartment.map(item => item.department),
    datasets: [
      {
        label: 'Tickets by Department',
        data: dashboardData.byDepartment.map(item => item.count),
        backgroundColor: [
          'rgba(54, 162, 235, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(201, 203, 207, 0.7)',
          'rgba(255, 99, 132, 0.7)',
          'rgba(255, 159, 64, 0.7)',
        ],
        borderColor: [
          'rgb(54, 162, 235)',
          'rgb(153, 102, 255)',
          'rgb(201, 203, 207)',
          'rgb(255, 99, 132)',
          'rgb(255, 159, 64)',
        ],
        borderWidth: 1,
      }
    ]
  } : null;

  // Status summary configuration for pie chart
  const statusSummaryData = dashboardData?.summary ? {
    labels: ['Open', 'In Progress', 'Closed'],
    datasets: [
      {
        data: [
          dashboardData.summary.open,
          dashboardData.summary.in_progress,
          dashboardData.summary.closed
        ],
        backgroundColor: [
          'rgba(255, 159, 64, 0.7)', // Orange for Open
          'rgba(54, 162, 235, 0.7)', // Blue for In Progress
          'rgba(75, 192, 192, 0.7)', // Green for Closed
        ],
        borderColor: [
          'rgb(255, 159, 64)',
          'rgb(54, 162, 235)',
          'rgb(75, 192, 192)',
        ],
        borderWidth: 1,
      }
    ]
  } : null;

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({ ...prev, [name]: value }));
  };

  if (loading && !dashboardData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading dashboard data...</div>
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-xl text-red-500">{error}</div>
        <Button onClick={fetchDashboardData}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
        <div className="fixed inset-0 w-full h-full z-0">
        <Particles
          particleColors={["#1E40AF", "#3B82F6", "#60A5FA"]}
          particleCount={150}
          particleSpread={10}
          speed={0.05}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={true}
          disableRotation={false}
        />
      </div>

        <div className="relative z-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">From:</label>
            <input
              type="date"
              name="from"
              value={dateRange.from}
              onChange={handleDateChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">To:</label>
            <input
              type="date"
              name="to"
              value={dateRange.to}
              onChange={handleDateChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="self-end">
            <Button onClick={fetchDashboardData} className="px-4 py-2">
              Update
            </Button>
          </div>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.summary?.total || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{dashboardData?.summary?.open || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{dashboardData?.summary?.in_progress || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Closed Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{dashboardData?.summary?.closed || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Ticket Status Distribution</CardTitle>
            <CardDescription>Current distribution of ticket statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {statusSummaryData && <Pie data={statusSummaryData} options={{ maintainAspectRatio: false }} />}
            </div>
          </CardContent>
        </Card>
        
        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets by Priority</CardTitle>
            <CardDescription>Distribution of tickets by priority level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {priorityChartData && <Bar 
                data={priorityChartData} 
                options={{ 
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Number of Tickets'
                      }
                    },
                    x: {
                      title: {
                        display: true,
                        text: 'Priority Level'
                      }
                    }
                  }
                }} 
              />}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Department Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets by Department</CardTitle>
            <CardDescription>Distribution of tickets across departments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {departmentChartData && <Pie data={departmentChartData} options={{ maintainAspectRatio: false }} />}
            </div>
          </CardContent>
        </Card>

        {/* Daily Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Ticket Activity</CardTitle>
            <CardDescription>Created vs Closed tickets over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {dailyChartData && <Line 
                data={dailyChartData} 
                options={{ 
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Number of Tickets'
                      }
                    },
                    x: {
                      title: {
                        display: true,
                        text: 'Date'
                      }
                    }
                  }
                }} 
              />}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User info */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Dashboard Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Viewing data as: <span className="font-semibold">{dashboardData?.scope || 'Unknown'}</span> | 
              Date Range: <span className="font-semibold">{new Date(dashboardData?.range?.from).toLocaleDateString()} - {new Date(dashboardData?.range?.to).toLocaleDateString()}</span> | 
              Timezone: <span className="font-semibold">{dashboardData?.range?.tz || 'Unknown'}</span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
          <FloatingNavFab
            items={[
              { label: "ดูรายการ Ticket", to: "/tickets", icon: "📋" },
              { label: "สร้าง Ticket ใหม่", to: "/create-ticket", icon: "📝" },
    
            ]}
          />
    </div>
  );
};

export default Dashboard;
