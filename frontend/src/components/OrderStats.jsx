import React, { useState, useEffect } from 'react';
import { Card, Row, Col, ProgressBar, ListGroup, Badge } from 'react-bootstrap';
import { 
  FaShoppingCart, 
  FaMoneyBillWave, 
  FaTruck, 
  FaCheckCircle,
  FaBoxOpen 
} from 'react-icons/fa';
import { orderAPI } from '../services/api';

const OrderStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await orderAPI.getStats();
      if (response.data.success) {
        const { summary, recentOrders } = response.data.data;
        setStats(summary);
        setRecentOrders(recentOrders);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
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

  if (loading) {
    return (
      <Row>
        <Col className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </Col>
      </Row>
    );
  }

  return (
    <>
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6}>
          <Card className="shadow border-0 bg-primary bg-opacity-10">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Orders</h6>
                  <h3 className="mb-0">{stats?.totalOrders || 0}</h3>
                </div>
                <div className="icon-shape bg-primary text-white rounded-circle p-3">
                  <FaShoppingCart size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="shadow border-0 bg-success bg-opacity-10">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Total Revenue</h6>
                  <h3 className="mb-0">{formatCurrency(stats?.totalRevenue || 0)}</h3>
                </div>
                <div className="icon-shape bg-success text-white rounded-circle p-3">
                  <FaMoneyBillWave size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="shadow border-0 bg-info bg-opacity-10">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Shipped</h6>
                  <h3 className="mb-0">
                    {stats?.statusCounts?.find(s => s.status === 'Shipped')?.count || 0}
                  </h3>
                </div>
                <div className="icon-shape bg-info text-white rounded-circle p-3">
                  <FaTruck size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="shadow border-0 bg-warning bg-opacity-10">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-2">Pending</h6>
                  <h3 className="mb-0">
                    {stats?.statusCounts?.find(s => s.status === 'Pending')?.count || 0}
                  </h3>
                </div>
                <div className="icon-shape bg-warning text-white rounded-circle p-3">
                  <FaBoxOpen size={24} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Status Distribution */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="shadow">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Order Status Distribution</h5>
            </Card.Header>
            <Card.Body>
              {stats?.statusCounts?.map(statusItem => {
                const percentage = (statusItem.count / stats.totalOrders) * 100;
                return (
                  <div key={statusItem.status} className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span>
                        <Badge bg={getStatusColor(statusItem.status)} className="me-2">
                          {statusItem.status}
                        </Badge>
                        <span className="text-muted">({statusItem.count})</span>
                      </span>
                      <span className="fw-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                    <ProgressBar 
                      variant={getStatusColor(statusItem.status)}
                      now={percentage}
                      className="rounded-pill"
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="shadow">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Recent Orders</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <ListGroup variant="flush">
                {recentOrders.length === 0 ? (
                  <ListGroup.Item className="text-center py-4 text-muted">
                    No recent orders
                  </ListGroup.Item>
                ) : (
                  recentOrders.map(order => (
                    <ListGroup.Item key={order._id} className="py-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-1">{order.orderId}</h6>
                          <small className="text-muted">{order.customerName}</small>
                        </div>
                        <Badge bg={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                      <div className="mt-2">
                        <small className="text-muted">
                          {order.productName} • ${order.totalAmount?.toFixed(2) || '0.00'}
                        </small>
                      </div>
                    </ListGroup.Item>
                  ))
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default OrderStats;