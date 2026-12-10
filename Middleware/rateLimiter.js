const limiter = require('express-rate-limit')

const rateLimiter = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 500,
    message: "Too many requests"
})

module.exports = rateLimiter; 