const amqp = require('amqplib');
const config = require('./config');

// Simulated email sending
function sendEmail(log) {
  console.log('   Sending email to admin@example.com');
  console.log(`   Subject: Error in ${log.service}`);
  console.log(`   Body: ${log.message}\n`);
}

async function consumeErrorLogs() {
  try {
    const connection = await amqp.connect(config.rabbitmq.url);
    const channel = await connection.createChannel();

    const queueInfo = config.rabbitmq.queues.error;
    
    await channel.assertQueue(queueInfo.name, { durable: true });
    
    console.log(`[ERROR CONSUMER] Waiting for error logs...\n`);

    channel.consume(queueInfo.name, (msg) => {
      if (msg !== null) {
        const log = JSON.parse(msg.content.toString());
        
        // Console output
        console.log(`[${log.timestamp}] ${log.message}`);
        console.log(`   Service: ${log.service}`);

        // Send email notification
        sendEmail(log);

        channel.ack(msg);
      }
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

consumeErrorLogs();
