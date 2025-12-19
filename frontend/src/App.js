import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/dist/ReactToastify.css';

// Components
import NavigationBar from './components/Navbar';
import HomePage from './pages/HomePage';
import OrdersPage from './pages/OrdersPage';
import TrackingPage from './pages/TrackingPage';
import StatisticsPage from './pages/StatisticsPage'; // Add this import

function App() {
  return (
    <Router>
      <div className="App">
        <NavigationBar />
        <main className="py-4" style={{ minHeight: 'calc(100vh - 72px)' }}>
          <Container fluid>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/track" element={<TrackingPage />} />
              <Route path="/stats" element={<StatisticsPage />} /> {/* Add this route */}
            </Routes>
          </Container>
        </main>
        <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;