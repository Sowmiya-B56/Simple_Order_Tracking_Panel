import React, { useState } from 'react';
import { Container, Row, Col, Button, Modal } from 'react-bootstrap';
import { FaPlus, FaEye } from 'react-icons/fa';
import OrderList from '../components/OrderList';
import OrderForm from '../components/OrderForm';
import { toast } from 'react-toastify';

const OrdersPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);

  const handleEdit = (order) => {
    setEditingOrder(order);
    setShowForm(true);
  };

  const handleView = (order) => {
    setViewingOrder(order);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingOrder(null);
    toast.success(editingOrder ? 'Order updated successfully!' : 'Order created successfully!');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  return (
    <Container fluid className="px-4 py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">Order Management</h2>
              <p className="text-muted mb-0">
                View, edit, and manage all your orders in one place
              </p>
            </div>
            <Button 
              variant="primary" 
              onClick={() => setShowForm(true)}
              className="px-4"
            >
              <FaPlus className="me-2" /> New Order
            </Button>
          </div>
        </Col>
      </Row>

      {/* Order List */}
      <Row>
        <Col>
          <OrderList 
            onEdit={handleEdit}
            onView={handleView}
          />
        </Col>
      </Row>

      {/* Order Form Modal */}
      <Modal 
        show={showForm} 
        onHide={() => {
          setShowForm(false);
          setEditingOrder(null);
        }}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {editingOrder ? 'Edit Order' : 'Create New Order'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <OrderForm 
            orderToEdit={editingOrder}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingOrder(null);
            }}
          />
        </Modal.Body>
      </Modal>

      {/* Order Details Modal */}
      <Modal 
        show={!!viewingOrder} 
        onHide={() => setViewingOrder(null)}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="bg-light">
          <Modal.Title>
            <FaEye className="me-2" />
            Order Details: {viewingOrder?.orderId}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {viewingOrder && (
            <div className="row">
              <div className="col-md-6 mb-3">
                <h6 className="text-muted">Customer Information</h6>
                <p className="mb-1">
                  <strong>Name:</strong> {viewingOrder.customerName}
                </p>
                <p className="mb-1">
                  <strong>Email:</strong> {viewingOrder.customerEmail}
                </p>
                <p className="mb-0">
                  <strong>Order Date:</strong> {formatDate(viewingOrder.orderDate)}
                </p>
              </div>
              
              <div className="col-md-6 mb-3">
                <h6 className="text-muted">Order Information</h6>
                <p className="mb-1">
                  <strong>Product:</strong> {viewingOrder.productName}
                </p>
                <p className="mb-1">
                  <strong>Quantity:</strong> {viewingOrder.quantity}
                </p>
                <p className="mb-0">
                  <strong>Total Amount:</strong> ${viewingOrder.totalAmount?.toFixed(2)}
                </p>
              </div>
              
              <div className="col-md-6 mb-3">
                <h6 className="text-muted">Shipping Address</h6>
                <p className="mb-1">
                  {viewingOrder.shippingAddress.street}
                </p>
                <p className="mb-1">
                  {viewingOrder.shippingAddress.city}, {viewingOrder.shippingAddress.state} {viewingOrder.shippingAddress.zipCode}
                </p>
                <p className="mb-0">
                  {viewingOrder.shippingAddress.country}
                </p>
              </div>
              
              <div className="col-md-6 mb-3">
                <h6 className="text-muted">Tracking Information</h6>
                <p className="mb-1">
                  <strong>Status:</strong>{' '}
                  <span className={`badge bg-${getStatusColor(viewingOrder.status)}`}>
                    {viewingOrder.status}
                  </span>
                </p>
                <p className="mb-1">
                  <strong>Tracking Number:</strong>{' '}
                  {viewingOrder.trackingNumber || 'Not assigned'}
                </p>
                <p className="mb-0">
                  <strong>Estimated Delivery:</strong>{' '}
                  {viewingOrder.estimatedDelivery 
                    ? formatDate(viewingOrder.estimatedDelivery)
                    : 'Not specified'
                  }
                </p>
              </div>
              
              {viewingOrder.notes && (
                <div className="col-12">
                  <h6 className="text-muted">Notes</h6>
                  <div className="bg-light p-3 rounded">
                    {viewingOrder.notes}
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setViewingOrder(null)}
          >
            Close
          </Button>
          <Button 
            variant="primary"
            onClick={() => {
              handleEdit(viewingOrder);
              setViewingOrder(null);
            }}
          >
            Edit Order
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default OrdersPage;