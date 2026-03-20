import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Pagination, Row, Col, Alert, Form } from 'react-bootstrap';
import Swal from 'sweetalert2';
import studentService from '../services/studentService';

const StudentList = ({ refreshTrigger, onEdit, searchTerm = '' }) => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [error, setError] = useState(null);
  const [localSearchTerm, setLocalSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents(currentPage);
  }, [refreshTrigger]);

  useEffect(() => {
    const searchValue = searchTerm.toLowerCase();
    
    if (searchValue.length >= 2) {
      const filtered = students.filter(student =>
        student.name.toLowerCase().includes(searchValue)
      );
      setFilteredStudents(filtered);
    } else if (searchValue.length === 0) {
      setFilteredStudents(students);
    }
  }, [searchTerm, students]);

  const fetchStudents = async (page) => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.getStudents(page, pageSize);
      setStudents(response.data);
      setFilteredStudents(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalRecords(response.pagination.totalRecords);
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to fetch students');
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You are about to delete ${name}. This cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await studentService.deleteStudent(id);
        await Swal.fire(
          'Deleted!',
          'Student has been deleted successfully.',
          'success'
        );
        fetchStudents(1);
      } catch (error) {
        await Swal.fire(
          'Error!',
          'Failed to delete student.',
          'error'
        );
      }
    }
  };

  const handleEdit = (student) => {
    onEdit(student);
  };

  const handlePageChange = (newPage) => {
    fetchStudents(newPage);
  };

  if (loading && students.length === 0) {
    return <div className="text-center py-5">Loading...</div>;
  }

  return (
    <>
      {error && <Alert variant="danger">{error}</Alert>}

      {students.length === 0 ? (
        <Alert variant="info">No students found. Add a new student to get started!</Alert>
      ) : (
        <>
          <div className="table-responsive">
            <Table striped bordered hover className="mt-4">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th>Class</th>
                  <th>Mark</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.age}</td>
                    <td>{student.class}</td>
                    <td>
                      <span className={`badge ${student.mark >= 80 ? 'bg-success' : student.mark >= 60 ? 'bg-warning' : 'bg-danger'}`}>
                        {student.mark || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <Button
                        variant="info"
                        size="sm"
                        onClick={() => handleEdit(student)}
                        className="me-2"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(student.id, student.name)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          <Row className="mt-4">
            <Col md={6}>
              <p className="text-muted">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalRecords)} of {totalRecords} records
              </p>
            </Col>
            <Col md={6} className="d-flex justify-content-end">
              {totalPages > 1 && (
                <Pagination>
                  <Pagination.First
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  />

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <Pagination.Item
                      key={page}
                      active={page === currentPage}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Pagination.Item>
                  ))}

                  <Pagination.Next
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  />
                  <Pagination.Last
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                  />
                </Pagination>
              )}
            </Col>
          </Row>
        </>
      )}
    </>
  );
};

export default StudentList;
