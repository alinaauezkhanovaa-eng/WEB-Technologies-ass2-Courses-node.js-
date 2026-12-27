const express = require('express');
const controller = require('../controllers/courses.controller');
const { validate } = require('../models/courses.model');
const { validateBody } = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validateBody(validate), controller.create)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validateBody(validate), controller.replace)
  .patch(validateBody(validate, { partial: true }), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
