const mongoose = require('mongoose');
const Book = require('../models/Book');
const Issue = require('../models/Issue');

// POST /api/issues - Issue a book
const issueBook = async (req, res) => {
  let decrementedBookId = null;

  try {
    const { studentName, bookId } = req.body || {};

    if (typeof studentName !== 'string' || !studentName.trim()) {
      return res.status(400).json({ message: 'studentName is required' });
    }

    if (!bookId) {
      return res.status(400).json({ message: 'bookId is required' });
    }

    if (!mongoose.isValidObjectId(bookId)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    // Atomically decrement copies only if at least 1 copy is available
    const updatedBook = await Book.findOneAndUpdate(
      { _id: bookId, copies: { $gte: 1 } },
      { $inc: { copies: -1 } },
      { new: true }
    );

    if (!updatedBook) {
      const existingBook = await Book.findById(bookId);
      if (!existingBook) {
        return res.status(404).json({ message: 'Book not found' });
      }
      return res.status(400).json({ message: 'No copies available to issue' });
    }

    decrementedBookId = updatedBook._id;

    const issue = await Issue.create({
      studentName: studentName.trim(),
      bookId: updatedBook._id,
    });

    const populatedIssue = await Issue.findById(issue._id).populate('bookId', 'title author copies');

    return res.status(201).json({
      message: 'Book issued successfully',
      data: populatedIssue,
    });
  } catch (err) {
    // Roll back copy decrement if issue record creation fails
    if (decrementedBookId) {
      try {
        await Book.findByIdAndUpdate(decrementedBookId, { $inc: { copies: 1 } });
      } catch (rollbackErr) {
        console.error('Failed to roll back book copies:', rollbackErr.message);
      }
    }

    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Server error while issuing book', error: err.message });
  }
};

// GET /api/issues - Get all issue records with book details
const getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate('bookId', 'title author copies')
      .sort({ issueDate: -1 });

    return res.status(200).json({
      count: issues.length,
      data: issues,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error while fetching issues', error: err.message });
  }
};

// PUT /api/issues/:id/return - Return a book
const returnBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid issue ID' });
    }

    // Atomically mark as Returned only if currently Issued
    const updatedIssue = await Issue.findOneAndUpdate(
      { _id: id, status: 'Issued' },
      { $set: { status: 'Returned' } },
      { new: true }
    );

    if (!updatedIssue) {
      const existingIssue = await Issue.findById(id);
      if (!existingIssue) {
        return res.status(404).json({ message: 'Issue record not found' });
      }
      return res.status(400).json({ message: 'Book has already been returned' });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      updatedIssue.bookId,
      { $inc: { copies: 1 } },
      { new: true }
    );

    const populatedIssue = await Issue.findById(updatedIssue._id).populate('bookId', 'title author copies');

    return res.status(200).json({
      message: updatedBook
        ? 'Book returned successfully'
        : 'Book marked as returned (original book record no longer exists)',
      data: populatedIssue,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error while returning book', error: err.message });
  }
};

module.exports = {
  issueBook,
  getAllIssues,
  returnBook,
};
