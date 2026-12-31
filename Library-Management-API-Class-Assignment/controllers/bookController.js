const mongoose = require('mongoose');
const Book = require('../models/Book');

// POST /api/books - Add a new book
const createBook = async (req, res) => {
  try {
    const { title, author, copies } = req.body || {};

    if (copies !== undefined && (typeof copies !== 'number' || Number.isNaN(copies) || copies < 0)) {
      return res.status(400).json({ message: 'Copies must be a non-negative number' });
    }

    const book = await Book.create({ title, author, copies });
    return res.status(201).json({
      message: 'Book added successfully',
      data: book,
    });
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Server error while adding book', error: err.message });
  }
};

// GET /api/books - Get all books
const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return res.status(200).json({
      count: books.length,
      data: books,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error while fetching books', error: err.message });
  }
};

// GET /api/books/:id - Get one book
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({ data: book });
  } catch (err) {
    return res.status(500).json({ message: 'Server error while fetching book', error: err.message });
  }
};

// PUT /api/books/:id - Update a book
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const { title, author, copies } = req.body || {};
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (author !== undefined) updates.author = author;
    if (copies !== undefined) {
      if (typeof copies !== 'number' || Number.isNaN(copies) || copies < 0) {
        return res.status(400).json({ message: 'Copies must be a non-negative number' });
      }
      updates.copies = copies;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Provide at least one field (title, author, or copies) to update' });
    }

    const book = await Book.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({
      message: 'Book updated successfully',
      data: book,
    });
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Server error while updating book', error: err.message });
  }
};

// DELETE /api/books/:id - Delete a book
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({
      message: 'Book deleted successfully',
      data: book,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error while deleting book', error: err.message });
  }
};

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
};
