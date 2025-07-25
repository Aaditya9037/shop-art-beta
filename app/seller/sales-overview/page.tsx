'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../app/context/AuthContext';
import Link from 'next/link';
import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface SalesDataItem {
  date: string;
  productsSold: number;
  totalRevenue: number;
}

export default function SalesOverviewPage() {
  const { isAuthenticated, role } = useAuth();
  const router = useRouter();
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'chart'
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [salesData, setSalesData] = useState<SalesDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSalesData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/orders');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const orders = await response.json();
        
        // Process orders to create sales data
        const salesData: { [key: string]: SalesDataItem } = orders.reduce((acc: { [key: string]: SalesDataItem }, order: any) => {
          const date = new Date(order.createdAt).toLocaleDateString(); // Assuming orders have a createdAt field
          if (!acc[date]) {
            acc[date] = { date, productsSold: 0, totalRevenue: 0 };
          }
          acc[date].productsSold += order.cart.length;
          acc[date].totalRevenue += order.totalPrice;
          return acc;
        }, {});

        setSalesData(Object.values(salesData).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSalesData();
  }, []);

  const productsToDisplayInTable = showAllProducts ? salesData : salesData.slice(0, 10);

  const chartData = {
    labels: salesData.map((data: any) => data.date),
    datasets: [
      {
        label: 'Products Sold',
        data: salesData.map((data: any) => data.productsSold),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `Products Sold Over Time`,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Number of Products Sold',
        },
        beginAtZero: true,
      },
    },
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login'); // Redirect to login if not authenticated
    } else if (role !== 'seller') {
      router.push('/'); // Redirect to home if not a seller
    }
  }, [isAuthenticated, role, router]);

  if (!isAuthenticated || role !== 'seller') {
    return <p>Access Denied.</p>; // Or a loading spinner while redirecting
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <Link href="/seller" className="navbar-brand">Seller Dashboard</Link>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link href="/seller" className="nav-link">Home</Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Products</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Orders</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Settings</a>
              </li>
            </ul>
          </div>
        </div>
      </nav>
      <main className="container mt-4">
        <h1 className="mb-4">Sales Overview</h1>
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="card-title mb-0">Detailed Sales Data</h5>
                  <div className="btn-group" role="group" aria-label="View mode">
                    <button type="button" className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setViewMode('table')}>Show as Table</button>
                    <button type="button" className={`btn btn-sm ${viewMode === 'chart' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setViewMode('chart')}>Show as Line Chart</button>
                  </div>
                </div>
                {loading ? (
                  <p className="text-center">Loading sales data...</p>
                ) : error ? (
                  <p className="text-center text-danger">Error: {error}</p>
                ) : (
                  viewMode === 'table' ? (
                    <div className="table-responsive">
                      <table className="table table-striped table-hover">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Products Sold</th>
                            <th>Total Revenue</th>
                          </tr>
                        </thead>
                        <tbody>
                          {productsToDisplayInTable.map((product: any) => (
                            <tr key={product.id}>
                              <td>{product.date}</td>
                              <td>{product.productsSold}</td>
                              <td>${product.totalRevenue}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!showAllProducts && salesData.length > 10 && (
                        <div className="text-center mt-3">
                          <button className="btn btn-outline-secondary" onClick={() => setShowAllProducts(true)}>
                            View Full ({salesData.length} entries)
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="chart-container p-3 border rounded">
                      {salesData.length > 0 ? (
                        <Line data={chartData} options={chartOptions} />
                      ) : (
                        <p className="text-muted text-center mt-2">No data available for this period.</p>
                      )}
                    </div>
                  )
                )}
                
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

