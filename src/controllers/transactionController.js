const prisma = require('../config/db');
const { getDashboardSummary } = require('../services/dashboardService');

// Create Transaction
const createTransaction = async (req, res) => {
  try {
    const { amount, type, category, description, date } = req.body;
    const userId = req.user.id;

    if (!amount || !type || !category) {
      return res.status(400).json({ success: false, message: 'Amount, type and category are required' });
    }

    if (!['income', 'expense'].includes(type.toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parseFloat(amount),
        type: type.toLowerCase(),
        category,
        description,
        date: date ? new Date(date) : new Date(),
        userId,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      transaction,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to create transaction' });
  }
};

// Get All Transactions with filters & pagination
const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category, type, startDate, endDate, page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = {
      userId,
      isDeleted: false,
    };

    if (category) whereClause.category = category;
    if (type) whereClause.type = type.toLowerCase();
    if (startDate) whereClause.date = { ...whereClause.date, gte: new Date(startDate) };
    if (endDate) whereClause.date = { ...whereClause.date, lte: new Date(endDate) };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: whereClause,
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.transaction.count({ where: whereClause }),
    ]);

    res.json({
      success: true,
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
};

// Get Dashboard Summary
const getSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const summary = await getDashboardSummary(userId);

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard summary' });
  }
};

// Soft Delete Transaction
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await prisma.transaction.update({
      where: { id: parseInt(id), userId },
      data: { isDeleted: true },
    });

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Failed to delete transaction' });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getSummary,
  deleteTransaction,
};