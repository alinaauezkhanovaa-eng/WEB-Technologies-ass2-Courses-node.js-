const Courses = require('../models/courses.model');
const HttpError = require('../errors/HttpError');
const { BASE_PATH } = require('../config');

function courseNotFound() {
  return new HttpError(404, 'Course not found');
}

async function list(req, res) {
  const courses = await Courses.findAll({ level: req.query.level });
  res.json({ count: courses.length, data: courses });
}

async function getOne(req, res) {
  const course = await Courses.findById(req.params.id);
  if (!course) throw courseNotFound();

  res.json({ data: course });
}

async function create(req, res) {
  const course = await Courses.create(req.body);
  res.status(201).set('Location', `${BASE_PATH}/${course.id}`).json({ data: course });
}

async function replace(req, res) {
  const course = await Courses.replace(req.params.id, req.body);
  if (!course) throw courseNotFound();

  res.json({ data: course });
}

async function update(req, res) {
  const course = await Courses.update(req.params.id, req.body);
  if (!course) throw courseNotFound();

  res.json({ data: course });
}

async function remove(req, res) {
  const removed = await Courses.remove(req.params.id);
  if (!removed) throw courseNotFound();

  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };
