const reportService = require('../services/reportService');

const createReportHandler = (type) => async (req, res) => {
  const report = await reportService.getReport(req.userId, type, req.query.date);
  res.json(report);
};

module.exports = {
  daily: createReportHandler('daily'),
  monthToDate: createReportHandler('month-to-date'),
  monthly: createReportHandler('monthly'),
};
