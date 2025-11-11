const amqp = require('amqplib');
const config = require('./config');

class LogProducer {
  constructor() {
    this.connection = null;
    this.channel = null;
  }

  async connect() {
    this.connection = await amqp.connect(config.rabbitmq.url);
    this.channel = await this.connection.createChannel();
    
    // Ensure exchange exists
    await this.channel.assertExchange(
      config.rabbitmq.exchange.name,
      config.rabbitmq.exchange.type,
      config.rabbitmq.exchange.options
    );
    
    console.log('Producer connected to RabbitMQ\n');
  }

  async publishLog(severity, message) {
    const logMessage = {
      severity,
      message,
      timestamp: new Date().toISOString(),
      service: 'user-service'
    };

    const content = Buffer.from(JSON.stringify(logMessage));

    // Publish to exchange with routing key = severity
    this.channel.publish(
      config.rabbitmq.exchange.name,  // Exchange name
      severity,                        // Routing key
      content,
      { 
        persistent: true,               // Survive broker restart
        contentType: 'application/json'
      }
    );

    console.log(`[${severity.toUpperCase()}] ${message}`);
  }

  async close() {
    await this.channel.close();
    await this.connection.close();
  }
}

// Demo: Generate various logs
async function main() {
  const producer = new LogProducer();
  await producer.connect();

  // Simulate different log scenarios
  const logs = [
    { severity: 'info', message: 'User logged in successfully' },
    { severity: 'info', message: 'Database connection established' },
    { severity: 'warning', message: 'API response time exceeded 2 seconds' },
    { severity: 'error', message: 'Failed to connect to external service' },
    { severity: 'critical', message: 'Database connection lost!' },
    { severity: 'info', message: 'Cache refreshed' },
    { severity: 'error', message: 'Payment gateway timeout' },
    { severity: 'critical', message: 'Disk space below 5%' }
  ];

  for (const log of logs) {
    await producer.publishLog(log.severity, log.message);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
  }

  console.log('\nAll logs published!');
  setTimeout(() => producer.close(), 1000);
}

main().catch(console.error);
