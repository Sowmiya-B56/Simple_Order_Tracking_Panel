import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card, Alert } from 'react-bootstrap';
import { FaSave, FaTimes, FaEdit } from 'react-icons/fa';
import { orderAPI } from '../services/api';

const OrderForm = ({ orderToEdit, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    productName: '',
    quantity: 1,
    status: 'Pending',
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    },
    estimatedDelivery: '',
    totalAmount: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Set form data if editing
  useEffect(() => {
    if (orderToEdit) {
      // Format date for input field
      const formattedOrder = {
        ...orderToEdit,
        estimatedDelivery: orderToEdit.estimatedDelivery 
          ? new Date(orderToEdit.estimatedDelivery).toISOString().split('T')[0]
          : ''
      };
      setFormData(formattedOrder);
    }
  }, [orderToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.customerEmail.trim()) newErrors.customerEmail = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.customerEmail)) newErrors.customerEmail = 'Email is invalid';
    if (!formData.productName.trim()) newErrors.productName = 'Product name is required';
    if (formData.quantity < 1) newErrors.quantity = 'Quantity must be at least 1';
    if (!formData.totalAmount || formData.totalAmount <= 0) newErrors.totalAmount = 'Total amount must be positive';
    if (!formData.estimatedDelivery) newErrors.estimatedDelivery = 'Estimated delivery date is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const orderData = {
        ...formData,
        quantity: parseInt(formData.quantity),
        totalAmount: parseFloat(formData.totalAmount),
        estimatedDelivery: new Date(formData.estimatedDelivery)
      };
      
      if (orderToEdit) {
        await orderAPI.updateOrder(orderToEdit.orderId, orderData);
      } else {
        await orderAPI.createOrder(orderData);
      }
      
      onSuccess();
      if (!orderToEdit) {
        // Reset form after successful creation
        setFormData({
          customerName: '',
          customerEmail: '',
          productName: '',
          quantity: 1,
          status: 'Pending',
          shippingAddress: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'USA'
          },
          estimatedDelivery: '',
          totalAmount: '',
          notes: ''
        });
      }
    } catch (error) {
      console.error('Error saving order:', error);
      setErrors({ submit: 'Failed to save order. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow">
      <Card.Header className="bg-primary text-white">
        <h5 className="mb-0">
          <FaEdit className="me-2" />
          {orderToEdit ? 'Edit Order' : 'Create New Order'}
        </h5>
      </Card.Header>
      
      <Card.Body>
        <Form onSubmit={handleSubmit}>
          {errors.submit && <Alert variant="danger">{errors.submit}</Alert>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Customer Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  isInvalid={!!errors.customerName}
                  placeholder="Enter customer name"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.customerName}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Email *</Form.Label>
                <Form.Control
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  isInvalid={!!errors.customerEmail}
                  placeholder="customer@example.com"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.customerEmail}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Product Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                  isInvalid={!!errors.productName}
                  placeholder="Enter product name"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.productName}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Quantity *</Form.Label>
                <Form.Control
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  isInvalid={!!errors.quantity}
                  min="1"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.quantity}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Total Amount ($) *</Form.Label>
                <Form.Control
                  type="number"
                  name="totalAmount"
                  value={formData.totalAmount}
                  onChange={handleChange}
                  isInvalid={!!errors.totalAmount}
                  step="0.01"
                  min="0"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.totalAmount}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Estimated Delivery *</Form.Label>
                <Form.Control
                  type="date"
                  name="estimatedDelivery"
                  value={formData.estimatedDelivery}
                  onChange={handleChange}
                  isInvalid={!!errors.estimatedDelivery}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.estimatedDelivery}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
          
          <h6 className="mt-4 mb-3">Shipping Address</h6>
          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label>Street Address *</Form.Label>
                <Form.Control
                  type="text"
                  name="shippingAddress.street"
                  value={formData.shippingAddress.street}
                  onChange={handleChange}
                  placeholder="123 Main St"
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>City *</Form.Label>
                <Form.Control
                  type="text"
                  name="shippingAddress.city"
                  value={formData.shippingAddress.city}
                  onChange={handleChange}
                  placeholder="New York"
                />
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>State *</Form.Label>
                <Form.Control
                  type="text"
                  name="shippingAddress.state"
                  value={formData.shippingAddress.state}
                  onChange={handleChange}
                  placeholder="NY"
                />
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>ZIP Code *</Form.Label>
                <Form.Control
                  type="text"
                  name="shippingAddress.zipCode"
                  value={formData.shippingAddress.zipCode}
                  onChange={handleChange}
                  placeholder="10001"
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Notes</Form.Label>
            <Form.Control
              as="textarea"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Any special instructions..."
            />
          </Form.Group>
          
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={onCancel}>
              <FaTimes className="me-1" /> Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : (
                <>
                  <FaSave className="me-1" /> {orderToEdit ? 'Update Order' : 'Create Order'}
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default OrderForm;