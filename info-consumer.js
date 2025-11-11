const amqp = require('amqplib');
const config = require('./config');

async function consumeInfoLogs() {
  try {
    const connection = await amqp.connect(config.rabbitmq.url);
    const channel = await connection.createChannel();

    const queueInfo = config.rabbitmq.queues.info;
    
    // Ensure queue exists
    await channel.assertQueue(queueInfo.name, { durable: true });
    
    console.log(`👂 [INFO CONSUMER] Waiting for info logs...\n`);

    // Consume messages
    channel.consume(queueInfo.name, (msg) => {
      if (msg !== null) {
        const log = JSON.parse(msg.content.toString());
        
        // Simple console logging
        console.log(`   [${log.timestamp}] ${log.message}`);
        console.log(`   Service: ${log.service}\n`);

        // Acknowledge message
        channel.ack(msg);
      }
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

consumeInfoLogs();
