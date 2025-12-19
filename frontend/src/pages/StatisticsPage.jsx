import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Form, Button } from 'react-bootstrap';
import { 
  FaChartBar, 
  FaFilter, 
  FaDownload, 
  FaCalendarAlt,
  FaMoneyBillWave,
  FaShoppingCart,
  FaTruck,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const StatisticsPage = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchStatistics();
    fetchRecentOrders();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await orderAPI.getStats();
      if (response.data.success) {
        setStats(response.data.data.summary);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      toast.error('Failed to load statistics');
    }
  };

  const fetchRecentOrders = async () => {
    try {
      const response = await orderAPI.getAllOrders();
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'warning',
      Processing: 'info',
      Shipped: 'primary',
      Delivered: 'success',
      Cancelled: 'danger'
    };
    return colors[status] || 'secondary';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const calculateAverageOrderValue = () => {
    if (!stats || stats.totalOrders === 0) return 0;
    return stats.totalRevenue / stats.totalOrders;
  };

  const getStatusCount = (status) => {
    if (!stats?.statusCounts) return 0;
    const statusItem = stats.statusCounts.find(s => s.status === status);
    return statusItem ? statusItem.count : 0;
  };

  const getStatusPercentage = (status) => {
    if (!stats || stats.totalOrders === 0) return 0;
    const count = getStatusCount(status);
    return ((count / stats.totalOrders) * 100).toFixed(1);
  };

  const filteredOrders = orders.filter(order => {
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    
    if (startDate && endDate) {
      const orderDate = new Date(order.orderDate);
      return orderDate >= startDate && orderDate <= endDate;
    }
    
    return true;
  });

  const exportToCSV = () => {
    // Simple CSV export
    const headers = ['Order ID', 'Customer', 'Product', 'Status', 'Amount', 'Date'];
    const csvData = filteredOrders.map(order => [
      order.orderId,
      order.customerName,
      order.productName,
      order.status,
      `$${order.totalAmount.toFixed(2)}`,
      new Date(order.orderDate).toLocaleDateString()
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `order-statistics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    toast.success('Data exported successfully!');
  };

  if (loading) {
    return (
      <Container fluid className="px-4 py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading statistics...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="px-4 py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <FaChartBar className="me-2 text-primary" />
                Order Statistics & Analytics
              </h2>
              <p className="text-muted mb-0">
                Comprehensive insights and analytics for your orders
              </p>
            </div>
            <Button variant="outline-primary" onClick={exportToCSV}>
              <FaDownload className="me-2" /> Export Data
            </Button>
          </div>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={4}>
              <Form.Group>
                <Form.Label>
                  <FaFilter className="me-2" /> Filter by Status
                </Form.Label>
                <Form.Select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  <FaCalendarAlt className="me-2" /> Date Range
                </Form.Label>
                <br />
                <DatePicker
                  selectsRange={true}
                  startDate={startDate}
                  endDate={endDate}
                  onChange={(update) => setDateRange(update)}
                  placeholderText="Select date range"
                  className="form-control"
                  isClearable={true}
                />
              </Form.Group>
            </Col>
            
            <Col md={2} className="text-end">
              <Button 
                variant="secondary" 
                onClick={() => {
                  setDateRange([null, null]);
                  setFilterStatus('all');
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow border-0 bg-primary bg-opacity-10 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Orders</h6>
                  <h3 className="mb-0">{stats?.totalOrders || 0}</h3>
                  <small className="text-muted">All time</small>
                </div>
                <div className="icon-shape bg-primary text-white rounded-circle p-3">
                  <FaShoppingCart size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow border-0 bg-success bg-opacity-10 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Revenue</h6>
                  <h3 className="mb-0">{formatCurrency(stats?.totalRevenue || 0)}</h3>
                  <small className="text-muted">
                    Avg: {formatCurrency(calculateAverageOrderValue())}
                  </small>
                </div>
                <div className="icon-shape bg-success text-white rounded-circle p-3">
                  <FaMoneyBillWave size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow border-0 bg-info bg-opacity-10 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Processing</h6>
                  <h3 className="mb-0">{getStatusCount('Processing')}</h3>
                  <small className="text-muted">{getStatusPercentage('Processing')}% of total</small>
                </div>
                <div className="icon-shape bg-info text-white rounded-circle p-3">
                  <FaClock size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="shadow border-0 bg-warning bg-opacity-10 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Pending</h6>
                  <h3 className="mb-0">{getStatusCount('Pending')}</h3>
                  <small className="text-muted">{getStatusPercentage('Pending')}% of total</small>
                </div>
                <div className="icon-shape bg-warning text-white rounded-circle p-3">
                  <FaClock size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Status Distribution */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="shadow h-100">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Order Status Distribution</h5>
            </Card.Header>
            <Card.Body>
              <Table hover className="align-middle">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Count</th>
                    <th>Percentage</th>
                    <th>Revenue</th>
                    <th>Avg. Order Value</th>
                  </tr>
                </thead>
                <tbody>
                  {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => {
                    const count = getStatusCount(status);
                    const percentage = getStatusPercentage(status);
                    
                    return (
                      <tr key={status}>
                        <td>
                          <span className={`badge bg-${getStatusColor(status)} me-2`}>
                            {status}
                          </span>
                        </td>
                        <td>
                          <strong>{count}</strong>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="progress flex-grow-1 me-2" style={{ height: '8px' }}>
                              <div 
                                className={`progress-bar bg-${getStatusColor(status)}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span>{percentage}%</span>
                          </div>
                        </td>
                        <td>
                          {status === 'Cancelled' ? '-' : formatCurrency(count * calculateAverageOrderValue())}
                        </td>
                        <td>
                          {status === 'Cancelled' ? '-' : formatCurrency(calculateAverageOrderValue())}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="shadow h-100">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Quick Stats</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-4">
                <h6 className="text-muted">Order Fulfillment Rate</h6>
                <h2 className="text-success">
                  {stats ? ((getStatusCount('Delivered') / stats.totalOrders) * 100).toFixed(1) : 0}%
                </h2>
                <small className="text-muted">
                  {getStatusCount('Delivered')} of {stats?.totalOrders || 0} orders delivered
                </small>
              </div>
              
              <div className="mb-4">
                <h6 className="text-muted">Cancellation Rate</h6>
                <h2 className="text-danger">
                  {stats ? ((getStatusCount('Cancelled') / stats.totalOrders) * 100).toFixed(1) : 0}%
                </h2>
                <small className="text-muted">
                  {getStatusCount('Cancelled')} of {stats?.totalOrders || 0} orders cancelled
                </small>
              </div>
              
              <div className="mb-4">
                <h6 className="text-muted">Average Processing Time</h6>
                <h2>2.5 Days</h2>
                <small className="text-muted">From order to shipment</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Orders Table */}
      <Card className="shadow">
        <Card.Header className="bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Filtered Orders ({filteredOrders.length})</h5>
          <small className="text-muted">
            {startDate && endDate ? 
              `Date Range: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}` : 
              'All Dates'}
          </small>
        </Card.Header>
        <Card.Body>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-5">
              <FaChartBar size={48} className="text-muted mb-3" />
              <h5>No orders found</h5>
              <p className="text-muted">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Order Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.slice(0, 10).map(order => (
                    <tr key={order._id}>
                      <td className="fw-semibold">{order.orderId}</td>
                      <td>{order.customerName}</td>
                      <td>{order.productName}</td>
                      <td>
                        <span className={`badge bg-${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="fw-semibold">${order.totalAmount.toFixed(2)}</td>
                      <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              {filteredOrders.length > 10 && (
                <div className="text-center mt-3">
                  <small className="text-muted">
                    Showing 10 of {filteredOrders.length} orders
                  </small>
                </div>
              )}
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StatisticsPage;