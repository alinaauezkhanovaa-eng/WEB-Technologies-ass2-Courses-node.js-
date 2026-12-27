const app = require('./app');
const { PORT } = require('./config');

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server listening on http://localhost:${PORT}`);
});
