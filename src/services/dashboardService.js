const prisma = require('../config/db');

const getDashboardSummary = async (userId) => {
  const [income, expense, categoryData, recent] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: 'income', isDeleted: false },
      _sum: { amount: true }
    }),
    prisma.transaction.aggregate({
      where: { userId, type: 'expense', isDeleted: false },
      _sum: { amount: true }
    }),
    prisma.transaction.groupBy({
      by: ['category'],
      where: { userId, isDeleted: false },
      _sum: { amount: true }
    }),
    prisma.transaction.findMany({
      where: { userId, isDeleted: false },
      orderBy: { date: 'desc' },
      take: 10,
      select: { id: true, amount: true, type: true, category: true, date: true, description: true }
    })
  ]);

  return {
    totalIncome: income._sum.amount || 0,
    totalExpense: expense._sum.amount || 0,
    netBalance: (income._sum.amount || 0) - (expense._sum.amount || 0),
    categoryBreakdown: categoryData,
    recentActivity: recent
  };
};

module.exports = { getDashboardSummary };