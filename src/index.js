const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
  console.log(`GlobePay POC listening on port ${config.port}`);
});

module.exports = server;
