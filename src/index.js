const app = require('./app');
const db = require('./infraestructure/db');

const PORT = process.env.PORT || 3000;

db.query('SELECT 1')
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Error connecting to database:', err.message);
    process.exit(1);
  });
