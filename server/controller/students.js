const express = require('express');
const { body, validationResult, param } = require('express-validator');
const pool = require('../db');

const router = express.Router();

// Validation middleware
const validateStudent = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('age').isInt({ min: 5, max: 100 }).withMessage('Age must be between 5 and 100'),
  body('class').trim().notEmpty().withMessage('Class is required'),
  body('mark').isFloat({ min: 0, max: 100 }).withMessage('Mark must be between 0 and 100')
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// CREATE - Add a new student
router.post('/', validateStudent, handleValidationErrors, async (req, res) => {
  try {
    const { name, email, age, class: studentClass, mark } = req.body;

    const checkEmail = await pool.query(
      'SELECT id FROM students WHERE email = $1',
      [email]
    );

    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const studentResult = await pool.query(
      'INSERT INTO students (name, email, age, class) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, email, age, studentClass]
    );

    const studentId = studentResult.rows[0].id;

    await pool.query(
      'INSERT INTO marks (student_id, mark) VALUES ($1, $2)',
      [studentId, mark]
    );

    res.status(201).json({
      id: studentId,
      name,
      email,
      age,
      class: studentClass,
      mark
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// Get all students with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await pool.query('SELECT COUNT(*) FROM students');
    const totalRecords = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalRecords / limit);

    // Get paginated students with their marks
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.age, s.class, m.mark, s.created_at
       FROM students s
       LEFT JOIN marks m ON s.id = m.student_id
       ORDER BY s.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      data: result.rows,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalRecords,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});



// Get single student by ID
router.get('/:id', param('id').isInt(), handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.age, s.class, m.mark, s.created_at
       FROM students s
       LEFT JOIN marks m ON s.id = m.student_id
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

//Update student information
router.put('/:id', param('id').isInt(), validateStudent, handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age, class: studentClass, mark } = req.body;

    const checkStudent = await pool.query(
      'SELECT id FROM students WHERE id = $1',
      [id]
    );

    if (checkStudent.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const emailCheck = await pool.query(
      'SELECT id FROM students WHERE email = $1 AND id != $2',
      [email, id]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const studentResult = await pool.query(
      'UPDATE students SET name = $1, email = $2, age = $3, class = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
      [name, email, age, studentClass, id]
    );

    // Update or insert mark
    const markCheck = await pool.query(
      'SELECT id FROM marks WHERE student_id = $1',
      [id]
    );

    if (markCheck.rows.length > 0) {
      await pool.query(
        'UPDATE marks SET mark = $1 WHERE student_id = $2',
        [mark, id]
      );
    } else {
      await pool.query(
        'INSERT INTO marks (student_id, mark) VALUES ($1, $2)',
        [id, mark]
      );
    }

    const student = studentResult.rows[0];
    res.json({
      id: student.id,
      name: student.name,
      email: student.email,
      age: student.age,
      class: student.class,
      mark
    });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ error: 'Failed to update student' });
  }
});

//Delete student record
router.delete('/:id', param('id').isInt(), handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;

    const checkStudent = await pool.query(
      'SELECT id FROM students WHERE id = $1',
      [id]
    );

    if (checkStudent.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    await pool.query('DELETE FROM marks WHERE student_id = $1', [id]);

    await pool.query('DELETE FROM students WHERE id = $1', [id]);

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ error: 'Failed to delete student' });
  }
});




module.exports = router;
