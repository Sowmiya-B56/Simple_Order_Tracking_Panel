import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Dropdown, Modal, Card } from 'react-bootstrap';
import { FaEye, FaEdit, FaTrash, FaFilter, FaSearch } from 'react-icons/fa';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';

const OrderList = ({ onEdit, onView }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModal, setDeleteModal] = useState({ show: false, orderId: null });

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      
      const response = await orderAPI.getAllOrders(params);
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await orderAPI.deleteOrder(deleteModal.orderId);
      toast.success('Order deleted successfully');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to delete order');
    } finally {
      setDeleteModal({ show: false, orderId: null });
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      Pending: 'warning',
      Processing: 'info',
      Shipped: 'primary',
      Delivered: 'success',
      Cancelled: 'danger'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredOrders = orders.filter(order => 
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card className="shadow">
        <Card.Body className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading orders...</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow mb-4">
        <Card.Body>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
            <h5 className="mb-3 mb-md-0">All Orders ({filteredOrders.length})</h5>
            
            <div className="d-flex flex-column flex-md-row gap-2 w-100 w-md-auto">
              <div className="input-group" style={{ maxWidth: '300px' }}>
                <span className="input-group-text">
                  <FaSearch />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, order ID, or product..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary">
                  <FaFilter className="me-1" /> 
                  {filterStatus === 'all' ? 'All Status' : filterStatus}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setFilterStatus('all')}>
                    All Status
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={() => setFilterStatus('Pending')}>
                    <Badge bg="warning">Pending</Badge>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilterStatus('Processing')}>
                    <Badge bg="info">Processing</Badge>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilterStatus('Shipped')}>
                    <Badge bg="primary">Shipped</Badge>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilterStatus('Delivered')}>
                    <Badge bg="success">Delivered</Badge>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilterStatus('Cancelled')}>
                    <Badge bg="danger">Cancelled</Badge>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>

          <div className="table-responsive">
            <Table hover className="align-middle">
              <thead>
                <tr className="bg-light">
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map(order => (
                    <tr key={order._id}>
                      <td className="fw-semibold">{order.orderId}</td>
                      <td>
                        <div>{order.customerName}</div>
                        <small className="text-muted">{order.customerEmail}</small>
                      </td>
                      <td>
                        <div>{order.productName}</div>
                        <small className="text-muted">Qty: {order.quantity}</small>
                      </td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td className="fw-semibold">${order.totalAmount.toFixed(2)}</td>
                      <td>{formatDate(order.orderDate)}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => onView(order)}
                            title="View Details"
                          >
                            <FaEye />
                          </Button>
                          <Button 
                            variant="outline-warning" 
                            size="sm"
                            onClick={() => onEdit(order)}
                            title="Edit Order"
                          >
                            <FaEdit />
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => setDeleteModal({ show: true, orderId: order.orderId })}
                            title="Delete Order"
                          >
                            <FaTrash />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={deleteModal.show} onHide={() => setDeleteModal({ show: false, orderId: null })}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this order? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteModal({ show: false, orderId: null })}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete Order
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default OrderList;