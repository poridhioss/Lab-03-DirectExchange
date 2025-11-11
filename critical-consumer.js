const amqp = require('amqplib');
const fs = require('fs');
const config = require('./config');

// Simulated database storage
function storeInDatabase(log) {
  const dbEntry = {
    id: Date.now(),
    severity: log.severity,
    message: log.message,
    service: log.service,
    timestamp: log.timestamp
  };
  
  // Simulate DB write (in real app, use MongoDB, PostgreSQL, etc.)
  fs.appendFileSync(
    'critical_logs.json', 
    JSON.stringify(dbEntry, null, 2) + ',\n'
  );
  
  console.log('Stored in database');
}

// Simulated SMS alert
function sendSMSAlert(log) {
  console.log('SMS Alert sent to +1234567890');
  console.log(`   Message: CRITICAL - ${log.message}`);
}

async function consumeCriticalLogs() {
  try {
    const connection = await amqp.connect(config.rabbitmq.url);
    const channel = await connection.createChannel();

    const queueInfo = config.rabbitmq.queues.critical;
    
    await channel.assertQueue(queueInfo.name, { durable: true });
    
    console.log(`[CRITICAL CONSUMER] Waiting for critical logs...\n`);

    channel.consume(queueInfo.name, (msg) => {
      if (msg !== null) {
        const log = JSON.parse(msg.content.toString());
        
        // Console output with emphasis
        console.log('\n==== CRITICAL ALERT ====');
        console.log(`   Time: ${log.timestamp}`);
        console.log(`   Service: ${log.service}`);
        console.log(`   Message: ${log.message}`);

        // Store in database
        storeInDatabase(log);

        // Send SMS alert
        sendSMSAlert(log);

        channel.ack(msg);
      }
    });

  } catch (error) {
    console.error('Error:', error.message);
  }
}

consumeCriticalLogs();
