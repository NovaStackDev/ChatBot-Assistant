import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../middlewares/errorHandler.js';
import chatService from '../services/chatService.js';

class ChatController {
  initialized = false;

  constructor() {
    // Inicializar el servicio
    this.initializeService();
  }

  initializeService = async () => {
    if (this.initialized) return;

    try {
      console.log('Initializing Chat Controller...');
      // Esperar a que el servicio esté inicializado
      while (!chatService.initialized) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      this.initialized = true;
      console.log('ChatController: Service initialized successfully');
    } catch (error) {
      console.error('ChatController: Failed to initialize service:', error);
      throw new Error('Failed to initialize chat service');
    }
  }

  chat = async (req, res, next) => {
    try {
      const { question } = req.query;
      console.log('\n--- New Chat Request ---');
      console.log(`Question: "${question}"`);

      if (!question?.trim()) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'El parámetro de pregunta es requerido y debe ser un texto válido');
      }

      if (!this.initialized) {
        await this.initializeService();
      }

      console.log('Processing question...');

      // Usar directamente el servicio para encontrar la mejor coincidencia
      const result = chatService.findBestMatchingQuestion(question);

      // Preparar la respuesta basada en el resultado del servicio
      const response = {
        status: 'ok',
        type: result.found ? 'answer' : 'no_match',
        data: {
          answer: result.answer,
          question: result.question,
          confidence: result.score || 0.0,
          found: result.found,
          message: result.answer
        }
      };

      console.log('Response:', JSON.stringify(response, null, 2));
      return res.json(response);

    } catch (error) {
      console.error('Error processing chat:', error);

      if (error instanceof ApiError) {
        return next(error);
      }

      next(new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Ocurrió un error al procesar tu solicitud. Por favor, inténtalo de nuevo más tarde.'
      ));
    }
  }

  /*   reloadQuestions = async (req, res, next) => {
      try {
        // Force reinitialization with current questions data
        await chatService.loadQuestions();
  
        res.json({
          status: 'ok',
          message: 'Preguntas recargadas exitosamente',
          count: chatService.questionsData.length
        });
      } catch (error) {
        console.error('Error reloading questions:', error);
        next(new ApiError(
          StatusCodes.INTERNAL_SERVER_ERROR,
          'Error al recargar las preguntas'
        ));
      }
    } */
}

export default new ChatController();
