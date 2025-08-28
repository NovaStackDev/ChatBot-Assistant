/**
 * @desc    Health check controller
 * @route   GET /api/health
 * @access  Public
 */
const healthCheck = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
};

export { healthCheck };
