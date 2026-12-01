const readingService = require('../services/readingService');

const create = async (req, res) => {
  const reading = await readingService.createReading(req.userId, req.body);
  res.status(201).json({ reading });
};

const list = async (req, res) => {
  const readings = await readingService.listReadings(req.userId, req.query);
  res.json({ readings });
};

const getById = async (req, res) => {
  const reading = await readingService.getReadingById(req.userId, req.params.id);
  res.json({ reading });
};

const replace = async (req, res) => {
  const reading = await readingService.updateReading(req.userId, req.params.id, req.body);
  res.json({ reading });
};

const patch = async (req, res) => {
  const reading = await readingService.updateReading(req.userId, req.params.id, req.body, {
    partial: true,
  });
  res.json({ reading });
};

const remove = async (req, res) => {
  await readingService.deleteReading(req.userId, req.params.id);
  res.json({ message: 'Reading deleted successfully.' });
};

module.exports = {
  create,
  list,
  getById,
  replace,
  patch,
  remove,
};
