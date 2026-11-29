import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { createUserRouter } from './routes/userRoutes.js';
import { createPlaceRouter } from './routes/placeRoutes.js';
import { createReviewRouter } from './routes/reviewRoutes.js';
import { createItineraryRouter } from './routes/itineraryRoutes.js';
import { createFavoriteRouter } from './routes/favoriteRoutes.js';
import { swaggerSpec } from './docs/openapi.js';
import { resolve } from 'node:path';
import { createPlacePhotoRouter } from './routes/placePhotoRoutes.js';
import { ValidationError } from './domain/errors/DomainError.js';
import { createPostRouter } from './routes/postRoutes.js';
import { createFeedRouter } from './routes/feedRoutes.js';

const REQUIRED_DEPENDENCIES = [
  'userController',
  'placeController',
  'reviewController',
  'itineraryController',
  'favoriteController',
  'postController',
  'feedController',
  'authenticateToken',
  'photoController',
  'uploadPlacePhoto',
];

export function createApp(dependencies = {}) {
  if (!dependencies || typeof dependencies !== 'object' || Array.isArray(dependencies)) {
    throw new TypeError('createApp requires a dependency object.');
  }

  for (const name of REQUIRED_DEPENDENCIES) {
    if (!dependencies[name]) throw new TypeError(`createApp requires ${name}.`);
  }

  if (typeof dependencies.uploadPlacePhoto !== 'function') {
  throw new TypeError('createApp requires uploadPlacePhoto to be a middleware function.');
  }

  if (typeof dependencies.authenticateToken !== 'function') {
    throw new TypeError('createApp requires authenticateToken to be a middleware function.');
  }

  const {
    userController,
    placeController,
    reviewController,
    itineraryController,
    favoriteController,
    photoController,
    postController,
    feedController,
    authenticateToken,
    uploadPlacePhoto,
    uploadsDirectory = resolve('uploads'),
    corsOptions = {},
  } = dependencies;

  const app = express();
  app.use(cors(corsOptions));
  app.use(express.json());
  app.use('/uploads', express.static(uploadsDirectory)); // Disponibiliza as fotografias salvas na pasta uploads.
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api/users', createUserRouter(userController));
  app.use('/api/places', createPlaceRouter(placeController, authenticateToken));
  app.use('/api/places', createPlacePhotoRouter(photoController, authenticateToken,uploadPlacePhoto));// Rotas responsáveis pelas fotografias dos lugares.
  app.use('/api/reviews', createReviewRouter(reviewController, authenticateToken));
  app.use('/api/itineraries', createItineraryRouter(itineraryController, authenticateToken));
  app.use('/api/posts', createPostRouter(postController, authenticateToken));
  app.use('/api/feed', createFeedRouter(feedController));
  app.use('/api/favorites', createFavoriteRouter(favoriteController, authenticateToken));

  // Recebe erros enviados pelo middleware de upload.
  app.use((error, _req, res, _next) => {
    if (error instanceof ValidationError) {
      return res.status(400).json({
        error: error.message,
      });
    }

    // Não expõe detalhes internos ao usuário.
    return res.status(500).json({
      error: 'Ocorreu um erro interno no servidor.',
    });
  });

  return app;
}
