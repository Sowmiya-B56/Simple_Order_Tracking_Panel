import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar } from 'react-bootstrap';
import { FaSearch, FaTruck, FaCheckCircle, FaClock, FaBox, FaShippingFast } from 'react-icons/fa';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';

const TrackingPage = () => {
  const [trackingId, setTrackingId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!trackingId.trim()) {
      toast.error('Please enter an order ID or tracking number');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await orderAPI.getOrder(trackingId);
      if (response.data.success) {
        setOrder(response.data.data);
        toast.success('Order found!');
      }
    } catch (err) {
      setError('Order not found. Please check the order ID and try again.');
      setOrder(null);
      toast.error('Order not found');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    const steps = {
      Pending: 1,
      Processing: 2,
      Shipped: 3,
      Delivered: 4,
      Cancelled: 0
    };
    return steps[status] || 1;
  };

  const getStatusIcon = (status, step) => {
    const icons = {
      1: <FaClock className="text-warning" size={24} />,
      2: <FaBox className="text-info" size={24} />,
      3: <FaShippingFast className="text-primary" size={24} />,
      4: <FaCheckCircle className="text-success" size={24} />
    };
    
    if (status === 'Cancelled') {
      return <FaClock className="text-danger" size={24} />;
    }
    
    return icons[step] || <FaClock size={24} />;
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      Pending: 'Order received and awaiting processing',
      Processing: 'Order is being prepared for shipment',
      Shipped: 'Order has been shipped and is in transit',
      Delivered: 'Order has been delivered successfully',
      Cancelled: 'Order has been cancelled'
    };
    return descriptions[status] || '';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Container fluid className="px-4 py-4">
      {/* Search Section */}
      <Row className="mb-5">
        <Col lg={8} className="mx-auto">
          <Card className="shadow border-0">
            <Card.Body className="p-5">
              <h2 className="text-center mb-4">
                <FaTruck className="me-3 text-primary" />
                Track Your Order
              </h2>
              <p className="text-center text-muted mb-4">
                Enter your Order ID or Tracking Number to check the current status
              </p>
              
              <Form onSubmit={handleSearch}>
                <div className="input-group input-group-lg">
                  <Form.Control
                    type="text"
                    placeholder="Enter Order ID (e.g., ORD1672534567890) or Tracking Number"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    className="py-3"
                  />
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={loading}
                    className="px-4"
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Searching...
                      </>
                    ) : (
                      <>
                        <FaSearch className="me-2" /> Track Order
                      </>
                    )}
                  </Button>
                </div>
              </Form>
              
              {error && (
                <Alert variant="danger" className="mt-3">
                  {error}
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Results Section */}
      {order && (
        <Row>
          <Col lg={10} className="mx-auto">
            {/* Order Summary Card */}
            <Card className="shadow mb-4">
              <Card.Header className="bg-light">
                <h5 className="mb-0">Order Summary</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Order ID</small>
                      <strong>{order.orderId}</strong>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Customer</small>
                      <strong>{order.customerName}</strong>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Order Date</small>
                      <strong>{formatDate(order.orderDate)}</strong>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Product</small>
                      <strong>{order.productName}</strong>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Tracking Number</small>
                      <strong>{order.trackingNumber || 'Not assigned'}</strong>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Total Amount</small>
                      <strong className="text-primary">${order.totalAmount?.toFixed(2)}</strong>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Tracking Progress */}
            <Card className="shadow mb-4">
              <Card.Header className="bg-light">
                <h5 className="mb-0">Tracking Status</h5>
              </Card.Header>
              <Card.Body>
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Order Progress</span>
                    <span className="fw-semibold">
                      {order.status === 'Cancelled' ? 'Cancelled' : `${getStatusStep(order.status) * 25}%`}
                    </span>
                  </div>
                  <ProgressBar 
                    variant={
                      order.status === 'Delivered' ? 'success' :
                      order.status === 'Cancelled' ? 'danger' :
                      order.status === 'Shipped' ? 'primary' :
                      order.status === 'Processing' ? 'info' : 'warning'
                    }
                    now={order.status === 'Cancelled' ? 100 : getStatusStep(order.status) * 25}
                    className="rounded-pill"
                    style={{ height: '10px' }}
                  />
                </div>

                {/* Status Steps */}
                <Row className="text-center">
                  {[
                    { step: 1, label: 'Pending', description: 'Order Placed' },
                    { step: 2, label: 'Processing', description: 'Preparing Order' },
                    { step: 3, label: 'Shipped', description: 'In Transit' },
                    { step: 4, label: 'Delivered', description: 'Delivered' }
                  ].map(({ step, label, description }) => {
                    const isActive = getStatusStep(order.status) >= step;
                    const isCurrent = getStatusStep(order.status) === step;
                    
                    return (
                      <Col key={step} xs={3}>
                        <div className="position-relative">
                          <div className={`rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center 
                            ${isActive ? 'bg-primary text-white' : 'bg-light text-muted'}`}
                            style={{ width: '60px', height: '60px', border: '3px solid #dee2e6' }}
                          >
                            {getStatusIcon(order.status, step)}
                          </div>
                          <div className="mt-2">
                            <h6 className={`mb-1 ${isActive ? 'text-primary' : 'text-muted'}`}>
                              {label}
                            </h6>
                            <small className="text-muted">{description}</small>
                            {isCurrent && order.status !== 'Cancelled' && (
                              <div className="mt-1">
                                <small className="badge bg-primary">Current</small>
                              </div>
                            )}
                          </div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>

                {/* Status Message */}
                <div className="text-center mt-4 p-4 bg-light rounded">
                  <h5 className="mb-2">Current Status: {order.status}</h5>
                  <p className="text-muted mb-0">{getStatusDescription(order.status)}</p>
                  
                  {order.estimatedDelivery && order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <div className="mt-3">
                      <p className="mb-0">
                        <strong>Estimated Delivery:</strong>{' '}
                        {formatDate(order.estimatedDelivery)}
                      </p>
                    </div>
                  )}
                </div>
              </Card.Body>
            </Card>

            {/* Shipping Information */}
            <Card className="shadow">
              <Card.Header className="bg-light">
                <h5 className="mb-0">Shipping Information</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <h6 className="text-muted mb-3">Delivery Address</h6>
                    <address className="mb-0">
                      <strong>{order.customerName}</strong><br />
                      {order.shippingAddress.street}<br />
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                      {order.shippingAddress.country}
                    </address>
                  </Col>
                  
                  <Col md={6}>
                    <h6 className="text-muted mb-3">Order Details</h6>
                    <div className="mb-2">
                      <strong>Product:</strong> {order.productName}
                    </div>
                    <div className="mb-2">
                      <strong>Quantity:</strong> {order.quantity}
                    </div>
                    <div className="mb-2">
                      <strong>Order Value:</strong> ${order.totalAmount?.toFixed(2)}
                    </div>
                    {order.notes && (
                      <div className="mt-3">
                        <strong>Special Instructions:</strong>
                        <div className="bg-light p-3 mt-2 rounded">
                          {order.notes}
                        </div>
                      </div>
                    )}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default TrackingPage;