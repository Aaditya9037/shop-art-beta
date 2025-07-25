'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../app/context/AuthContext';
import Link from 'next/link';

export default function SellerPage() {
  const { isAuthenticated, userId, role, logout } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState('light'); // 'light' or 'dark'

  useEffect(() => {
    // Load theme from localStorage on component mount
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    if (!isAuthenticated) {
      router.push('/login'); // Redirect to login if not authenticated
    } else if (role !== 'seller') {
      router.push('/'); // Redirect to home if not a seller
    }
  }, [isAuthenticated, role, router]);

  useEffect(() => {
    // Apply theme to document element and save to localStorage whenever theme changes
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const toggleTheme = (newTheme: string) => {
    setTheme(newTheme);
  };

  if (!isAuthenticated || role !== 'seller') {
    return <p>Access Denied.</p>; // Or a loading spinner while redirecting
  }

  return (
    <div className={`theme-${theme}`}>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <a className="navbar-brand" href="#">Seller Dashboard</a>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link active" aria-current="page" href="#">Home</a>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/seller/manage-product">Products</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/seller/orders">Orders</Link>
              </li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  Settings
                </a>
                <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                  <li><button className="dropdown-item" onClick={() => toggleTheme('light')}>Light Mode</button></li>
                  <li><button className="dropdown-item" onClick={() => toggleTheme('dark')}>Dark Mode</button></li>
                </ul>
              </li>
              <li className="nav-item">
                <button className="nav-link btn btn-link" onClick={handleLogout} style={{ color: 'white', textDecoration: 'none' }}>Logout</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container mt-4">
        <h1 className="mb-4">Welcome, {userId}!</h1>

        <div className="row">
          <div className="col-md-4 mb-4">
            <Link href="/seller/sales-overview" className="card shadow-sm h-100 text-decoration-none text-dark">
              <div className="card-body">
                <h5 className="card-title">Sales Overview</h5>
                <p className="card-text">Total Sales: $0.00</p>
                <p className="card-text">Orders Today: 0</p>
                <span className="btn btn-primary">View Sales Report</span>
              </div>
            </Link>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Product Listings</h5>
                <p className="card-text">Active Products: 0</p>
                <p className="card-text">Pending Approval: 0</p>
                <Link href="/seller/manage-product" className="btn btn-success">Manage Products</Link>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Orders</h5>
                <p className="card-text">New Orders: 0</p>
                <p className="card-text">Shipped Today: 0</p>
                <Link href="/seller/orders" className="btn btn-info">View All Orders</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title">Quick Actions</h5>
                <div className="d-grid gap-2 d-md-flex justify-content-md-start">
                  <Link href="/seller/manage-product/add-product" className="btn btn-outline-primary me-md-2">Add New Product</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
