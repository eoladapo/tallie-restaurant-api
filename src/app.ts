import 'reflect-metadata';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/env';
import { AppDataSource } from './config/data-source';
import { redisClient } from './config/redis';
import { logger } from './config/logger';
import { errorHandler } from './middleware/error-handler';
import routes from './routes';
import swaggerDocument from './generated/swagger.json';

const app = express();

app.use(express.json());
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api', routes);
app.use(errorHandler);

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    logger.info('Database connected');

    await redisClient.connect().catch(() => {
      logger.warn('Redis connection failed, running without cache');
    });

    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

// Only start the server if this file is run directly (not imported by tests)
if (require.main === module) {
  bootstrap();
}

export { app, bootstrap };
