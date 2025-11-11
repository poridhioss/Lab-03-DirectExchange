require('dotenv').config();
module.exports = {
  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://localhost',
    exchange: {
      name: 'logs_direct',
      type: 'direct',
      options: {
        durable: true  // Survive broker restart
      }
    },
    queues: {
      info: {
        name: 'info_logs',
        routingKey: 'info'
      },
      warning: {
        name: 'warning_logs',
        routingKey: 'warning'
      },
      error: {
        name: 'error_logs',
        routingKey: 'error'
      },
      critical: {
        name: 'critical_logs',
        routingKey: 'critical'
      }
    },
    // log producer API configuration
    api: {
        port: process.env.PORT || 4000,
    },
  }
};
