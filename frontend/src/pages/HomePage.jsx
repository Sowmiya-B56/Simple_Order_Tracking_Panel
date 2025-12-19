import React, { useState } from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaPlus, 
  FaSearch, 
  FaChartLine, 
  FaTruck, 
  FaShieldAlt,
  FaClock 
} from 'react-icons/fa';
import OrderForm from '../components/OrderForm';
import OrderStats from '../components/OrderStats';
import { toast } from 'react-toastify';

const HomePage = () => {
  const [showOrderForm, setShowOrderForm] = useState(false);

  const handleOrderSuccess = () => {
    setShowOrderForm(false);
    toast.success('Order processed successfully!');
  };

  return (
    <Container fluid className="px-4">
      {/* Hero Section - Fixed (No hover) */}
      <Row className="align-items-center mb-5 py-5 bg-gradient-primary rounded-3">
        <Col lg={8}>
          <h1 className="display-5 fw-bold mb-3 text-white">Track Your Orders Effortlessly</h1>
          <p className="lead mb-4 text-white">
            Manage and monitor all your orders in one place. Real-time tracking, 
            detailed analytics, and seamless order management.
          </p>
          <div className="d-flex flex-wrap gap-3">
            <Button 
              variant="light" 
              size="lg" 
              className="px-4"
              onClick={() => setShowOrderForm(true)}
            >
              <FaPlus className="me-2" /> Create New Order
            </Button>
            <Button 
              as={Link} 
              to="/track" 
              variant="outline-light" 
              size="lg" 
              className="px-4"
            >
              <FaSearch className="me-2" /> Track Order
            </Button>
          </div>
        </Col>
        <Col lg={4} className="d-none d-lg-block">
          <div className="text-center">
            <div className="bg-white rounded-circle p-4 d-inline-block">
              <FaTruck size={80} className="text-primary" />
            </div>
          </div>
        </Col>
      </Row>

      {/* Quick Stats & Form */}
      <Row className="mb-5">
        <Col lg={8}>
          <OrderStats />
        </Col>
        <Col lg={4}>
          {showOrderForm ? (
            <OrderForm 
              onSuccess={handleOrderSuccess}
              onCancel={() => setShowOrderForm(false)}
            />
          ) : (
            <Card className="shadow h-100">
              <Card.Header className="bg-bright-primary text-white">
                <h5 className="mb-0">Create New Order</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column justify-content-center text-center p-4">
                <div className="icon-shape bg-primary bg-opacity-10 text-primary rounded-circle p-3 mx-auto mb-3">
                  <FaPlus size={30} />
                </div>
                <h4 className="mb-3">Create New Order</h4>
                <p className="text-muted mb-4">
                  Start tracking a new order. Fill in customer details, product information, and shipping address.
                </p>
                <Button 
                  variant="primary" 
                  size="lg"
                  onClick={() => setShowOrderForm(true)}
                  className="mt-2"
                >
                  <FaPlus className="me-2" /> Create Order
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Features Section - Normal Cards (No hover) */}
      <Row className="mb-5">
        <h3 className="mb-4">Why Choose Our Order Tracking System?</h3>
        
        <Col md={4} className="mb-4">
          <Card className="shadow border">
            <Card.Body className="p-4">
              <div className="icon-shape bg-primary bg-opacity-10 text-primary rounded-circle p-3 d-inline-block mb-3">
                <FaClock size={24} />
              </div>
              <h5 className="mb-3">Real-time Tracking</h5>
              <p className="text-muted">
                Monitor your orders in real-time with live status updates and delivery estimates.
              </p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} className="mb-4">
          <Card className="shadow border">
            <Card.Body className="p-4">
              <div className="icon-shape bg-success bg-opacity-10 text-success rounded-circle p-3 d-inline-block mb-3">
                <FaChartLine size={24} />
              </div>
              <h5 className="mb-3">Advanced Analytics</h5>
              <p className="text-muted">
                Get detailed insights into your order patterns, revenue, and customer behavior.
              </p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} className="mb-4">
          <Card className="shadow border">
            <Card.Body className="p-4">
              <div className="icon-shape bg-warning bg-opacity-10 text-warning rounded-circle p-3 d-inline-block mb-3">
                <FaShieldAlt size={24} />
              </div>
              <h5 className="mb-3">Secure & Reliable</h5>
              <p className="text-muted">
                Enterprise-grade security with data encryption and secure API endpoints.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default HomePage;