const amqp = require('amqplib');
const config = require('./config');

async function setupExchange() {
  try {
    // 1. Connect to RabbitMQ
    console.log('Connecting to RabbitMQ...');
    const connection = await amqp.connect(config.rabbitmq.url);
    const channel = await connection.createChannel();

    // 2. Create Direct Exchange
    const exchangeName = config.rabbitmq.exchange.name;
    const exchangeType = config.rabbitmq.exchange.type;
    
    await channel.assertExchange(
      exchangeName, 
      exchangeType, 
      config.rabbitmq.exchange.options
    );
    console.log(`Exchange "${exchangeName}" created (type: ${exchangeType})`);

    // 3. Create queues and bind them to exchange
    const queues = config.rabbitmq.queues;
    
    for (const [severity, queueInfo] of Object.entries(queues)) {
      // Create queue
      await channel.assertQueue(queueInfo.name, { durable: true });
      
      // Bind queue to exchange with routing key
      await channel.bindQueue(
        queueInfo.name,        // Queue name
        exchangeName,          // Exchange name
        queueInfo.routingKey   // Routing key (binding key)
      );
      
      console.log(`Queue "${queueInfo.name}" bound with routing key "${queueInfo.routingKey}"`);
    }

    console.log('\n🎉 Setup complete! Exchange and queues are ready.\n');
    
    await channel.close();
    await connection.close();
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

setupExchange();
