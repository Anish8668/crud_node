import React, { useState, useEffect } from 'react';
import { Form, Button, Container, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import studentService from '../services/studentService';

const StudentForm = ({ onSubmit, student = null, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    class: '',
    mark: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name,
        email: student.email,
        age: student.age,
        class: student.class,
        mark: student.mark || ''
      });
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else if (formData.age < 5 || formData.age > 100) {
      newErrors.age = 'Age must be between 5 and 100';
    }

    if (!formData.class.trim()) {
      newErrors.class = 'Class is required';
    }

    if (!formData.mark) {
      newErrors.mark = 'Mark is required';
    } else if (formData.mark < 0 || formData.mark > 100) {
      newErrors.mark = 'Mark must be between 0 and 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
      setFormData({
        name: '',
        email: '',
        age: '',
        class: '',
        mark: ''
      });
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <Form.Group className="mb-3">
        <Form.Label>Name</Form.Label>
        <Form.Control
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          isInvalid={!!errors.name}
          placeholder="Enter student name"
        />
        <Form.Control.Feedback type="invalid">
          {errors.name}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Email</Form.Label>
        <Form.Control
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          isInvalid={!!errors.email}
          placeholder="Enter email address"
        />
        <Form.Control.Feedback type="invalid">
          {errors.email}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Age</Form.Label>
        <Form.Control
          type="number"
          name="age"
          value={formData.age}
          onChange={handleChange}
          isInvalid={!!errors.age}
          placeholder="Enter age"
          min="5"
          max="100"
        />
        <Form.Control.Feedback type="invalid">
          {errors.age}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Class</Form.Label>
        <Form.Control
          type="text"
          name="class"
          value={formData.class}
          onChange={handleChange}
          isInvalid={!!errors.class}
          placeholder="Enter class (e.g., 12A)"
        />
        <Form.Control.Feedback type="invalid">
          {errors.class}
        </Form.Control.Feedback>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Mark</Form.Label>
        <Form.Control
          type="number"
          name="mark"
          value={formData.mark}
          onChange={handleChange}
          isInvalid={!!errors.mark}
          placeholder="Enter mark"
          min="0"
          max="100"
          step="0.5"
        />
        <Form.Control.Feedback type="invalid">
          {errors.mark}
        </Form.Control.Feedback>
      </Form.Group>

      <div className="d-grid gap-2 d-md-flex justify-content-md-end">
        <Button variant="primary" type="submit">
          {student ? 'Update Student' : 'Add Student'}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </Form>
  );
};

export default StudentForm;
