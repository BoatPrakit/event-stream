const http = require('http');

// Create HTTP server
const server = http.createServer((req, res) => {
  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });

  console.log('Client connected to SSE stream');

  // Send initial connection message
  res.write(`event: connect\ndata: {"message": "Connected to SSE stream", "timestamp": "${new Date().toISOString()}"}\n\n`);

  let messageCount = 0;
  let pingInterval;
  let messageInterval;

  // Send ping events every 5 seconds
  pingInterval = setInterval(() => {
    const pingData = {
      type: 'ping',
      timestamp: new Date().toISOString(),
      message: 'Heartbeat - connection still alive'
    };
    res.write(`event: ping\ndata: ${JSON.stringify(pingData)}\n\n`);
    console.log('Sent ping event');
  }, 5000);

  // Send various types of messages every 3 seconds
  messageInterval = setInterval(() => {
    messageCount++;
    const timestamp = new Date().toISOString();
    
    // Rotate through different event types
    const eventTypes = ['update', 'message', 'notification', 'status'];
    const eventType = eventTypes[messageCount % eventTypes.length];
    
    const messageData = {
      id: messageCount,
      type: eventType,
      timestamp: timestamp,
      message: `This is message #${messageCount}`,
      data: {
        value: Math.floor(Math.random() * 100),
        status: ['online', 'offline', 'busy', 'away'][Math.floor(Math.random() * 4)],
        progress: Math.floor(Math.random() * 100)
      }
    };

    res.write(`event: ${eventType}\ndata: ${JSON.stringify(messageData)}\n\n`);
    console.log(`Sent ${eventType} event #${messageCount}`);

    // Occasionally send error events (every 10 messages)
    if (messageCount % 10 === 0) {
      const errorData = {
        type: 'error',
        timestamp: timestamp,
        message: 'This is a simulated error event',
        code: 'SIMULATED_ERROR',
        severity: 'low'
      };
      res.write(`event: error\ndata: ${JSON.stringify(errorData)}\n\n`);
      console.log('Sent error event');
    }
  }, 3000);

  // Handle client disconnect
  req.on('close', () => {
    console.log('Client disconnected from SSE stream');
    clearInterval(pingInterval);
    clearInterval(messageInterval);
  });
});

// Start server on port 3001
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`SSE Simulator Server running on http://localhost:${PORT}`);
  console.log('You can test it by visiting: http://localhost:3001');
  console.log('');
  console.log('Or use it with the SSE component by setting the URL to:');
  console.log(`http://localhost:${PORT}/api/sse-demo`);
  console.log('');
  console.log('The server will send:');
  console.log('- Ping events every 5 seconds (heartbeat)');
  console.log('- Various message types every 3 seconds');
  console.log('- Error events every 10 messages');
  console.log('');
});

// Handle server errors
server.on('error', (err) => {
  console.error('Server error:', err);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down SSE Simulator Server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
