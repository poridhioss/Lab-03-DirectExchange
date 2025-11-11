const amqp = require('amqplib');
const fs = require('fs');
const config = require('./config');

async function consumeWarningLogs() {
  try {
    const connection = await amqp.connect(config.rabbitmq.url);
    const channel = await connection.createChannel();

    const queueInfo = config.rabbitmq.queues.warning;
    
    await channel.assertQueue(queueInfo.name, { durable: true });
    
    console.log(`   [WARNING CONSUMER] Waiting for warning logs...\n`);

    channel.consume(queueInfo.name, (msg) => {
      if (msg !== null) {
        const log = JSON.parse(msg.content.toString());
        
        // Console output
        console.log(`   [${log.timestamp}] ${log.message}`);
        console.log(`   Service: ${log.service}\n`);

        // Write to file
        const logLine = `[WARNING] ${log.timestamp} - ${log.service} - ${log.message}\n`;
        fs.appendFileSync('warnings.log', logLine);
        console.log('      Logged to warnings.log\n');

        channel.ack(msg);
      }
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

consumeWarningLogs();
