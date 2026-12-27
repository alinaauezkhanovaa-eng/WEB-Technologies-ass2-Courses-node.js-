const express = require('express');
const { BASE_PATH } = require('./config');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const infoRouter = require('./routes/info.routes');
const coursesRouter = require('./routes/courses.routes');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.use('/', infoRouter);
app.use(BASE_PATH, coursesRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
