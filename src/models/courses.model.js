const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { DATA_FILE } = require('../config');

const LEVELS = ['beginner', 'intermediate', 'advanced'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

const rules = {
  title: {
    required: true,
    check: (v) => (isNonEmptyString(v) ? null : 'title must be a non-empty string'),
  },
  instructor: {
    required: false,
    check: (v) => (isNonEmptyString(v) ? null : 'instructor must be a non-empty string'),
  },
  level: {
    required: true,
    check: (v) => (LEVELS.includes(v) ? null : `level must be one of: ${LEVELS.join(', ')}`),
  },
  credits: {
    required: false,
    check: (v) =>
      Number.isInteger(v) && v >= 1 && v <= 10 ? null : 'credits must be an integer from 1 to 10',
  },
};

function validate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const [field, rule] of Object.entries(rules)) {
    const value = body[field];

    if (value === undefined) {
      if (!partial && rule.required) errors.push(`${field} is required`);
      continue;
    }

    const error = rule.check(value);
    if (error) {
      errors.push(error);
    } else {
      data[field] = typeof value === 'string' ? value.trim() : value;
    }
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push('at least one course field must be sent');
  }

  return { errors, data };
}

async function writeAll(courses) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(courses, null, 2) + '\n', 'utf-8');
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw err;
  }
}

async function findAll({ level } = {}) {
  const courses = await readAll();
  if (level === undefined) return courses;

  const wanted = String(level).toLowerCase();
  return courses.filter((course) => course.level.toLowerCase() === wanted);
}

async function findById(id) {
  const courses = await readAll();
  return courses.find((course) => course.id === id);
}

async function create(data) {
  const now = new Date().toISOString();
  const course = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };

  const courses = await readAll();
  courses.push(course);
  await writeAll(courses);
  return course;
}

async function replace(id, data) {
  const courses = await readAll();
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return null;

  const existing = courses[index];
  courses[index] = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(courses);
  return courses[index];
}

async function update(id, data) {
  const courses = await readAll();
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return null;

  courses[index] = { ...courses[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(courses);
  return courses[index];
}

async function remove(id) {
  const courses = await readAll();
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) return false;

  courses.splice(index, 1);
  await writeAll(courses);
  return true;
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
