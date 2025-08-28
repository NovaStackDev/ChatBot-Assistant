const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET',
  timeout: 1000, // 1 second timeout
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    process.exit(0); // Exit with success code if health check passes
  } else {
    process.exit(1); // Exit with error code if health check fails
  }
});

req.on('error', (error) => {
  console.error('Health check failed:', error);
  process.exit(1); // Exit with error code if there's an error
});

req.end();
