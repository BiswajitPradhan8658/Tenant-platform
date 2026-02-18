require("dotenv").config();

const config = require("./src/config/config");
const app = require("./src/app");
const prisma = require("./src/config/prismaClient");

const PORT = config.port;

// Start server
const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log('DB Connected');
});

// Graceful Shutdown Handler
// Safely disconnect Prisma and close server on shutdown signals
const gracefulShutdown = async (signal) => {
    console.log(`\n${signal} signal received: closing gracefully...`);

    // Close server from accepting new connections
    server.close(async () => {
        console.log("Server closed");

        try {
            // Disconnect Prisma Client
            await prisma.$disconnect();
            console.log("Prisma disconnected successfully");
        } catch (error) {
            console.error("Error disconnecting Prisma:", error);
            process.exit(1);
        }

        console.log("Application shutdown complete");
        process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
        console.error("Forced shutdown after 10 seconds");
        process.exit(1);
    }, 10000);
};

// Listen for shutdown signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);});