import React, { useState } from 'react';
import { Container, Card, Button, Modal, Form } from 'react-bootstrap';
import Swal from 'sweetalert2';
import 'bootstrap/dist/css/bootstrap.min.css';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import studentService from './services/studentService';
import './App.css';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleFormSubmit = async (formData) => {
    try {
      if (editingStudent) {
        await studentService.updateStudent(editingStudent.id, formData);
        await Swal.fire(
          'Updated!',
          'Student has been updated successfully.',
          'success'
        );
      } else {
        await studentService.createStudent(formData);
        await Swal.fire(
          'Created!',
          'Student has been added successfully.',
          'success'
        );
      }
      setRefreshTrigger(prev => prev + 1);
      setEditingStudent(null);
      setShowModal(false);
    } catch (error) {
      const errorMsg = error?.errors?.[0]?.msg || error?.error || 'An error occurred';
      await Swal.fire(
        'Error!',
        errorMsg,
        'error'
      );
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditingStudent(null);
    setShowModal(true);
  };

  return (
    <div className="App bg-light min-vh-100">
      {/* Navigation Bar */}
      <nav className="navbar navbar-dark bg-dark mb-4">
        <Container>
          <span className="navbar-brand mb-0 h1">Nadsoft Test</span>
        </Container>
      </nav>

      <Container>
        <Card className="shadow-sm">
          <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center" style={{gap: '15px'}}>
            <Form.Control
              type="text"
              placeholder="🔍 Search students by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control-sm"
              style={{maxWidth: '300px'}}
            />
            <Button 
              variant="light" 
              size="sm"
              onClick={handleAddNew}
            >
              ➕ Add New Student
            </Button>
          </Card.Header>
          <Card.Body>
            <StudentList 
              refreshTrigger={refreshTrigger}
              onEdit={handleEditStudent}
              searchTerm={searchTerm}
            />
          </Card.Body>
        </Card>
      </Container>

      {/* Modal for Add/Edit */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingStudent ? 'Edit Student' : 'Add New Student'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <StudentForm 
            student={editingStudent}
            onSubmit={handleFormSubmit}
            onCancel={() => setShowModal(false)}
          />
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default App;
