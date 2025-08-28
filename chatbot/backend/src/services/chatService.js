import { readFile } from 'fs/promises';
import { findBestMatch } from 'string-similarity';
import config from '../config/config.js';

class ChatService {
  constructor() {
    this.questionsData = [];
    this.initialized = false;
    this.initialize();
  }

  async initialize() {
    try {
      await this.loadQuestions();
      this.initialized = true;
      console.log('ChatService initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ChatService:', error);
      this.initialized = false;
    }
  }

  // Cargar preguntas desde el archivo JSON
  async loadQuestions() {
    try {
      console.log('Loading questions from:', config.paths.questions);
      const data = await readFile(config.paths.questions, 'utf8');
      this.questionsData = JSON.parse(data);
      console.log(`Successfully loaded ${this.questionsData.length} questions`);
      return this.questionsData;
    } catch (error) {
      console.error('Error loading questions:', error);
      throw new Error(`Failed to load questions: ${error.message}`);
    }
  }

  // Normalizar el texto para comparación
  normalizeText(text) {
    if (!text) return '';
    return text
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
      .replace(/[.,;:!?¿¡]/g, '') // Eliminar signos de puntuación
      .replace(/\s+/g, ' ') // Reemplazar múltiples espacios por uno solo
      .trim();
  }

  // Encontrar la pregunta que mejor coincida
  findBestMatchingQuestion(userQuestion) {
    if (!this.initialized || !this.questionsData.length) {
      const errorMsg = !this.initialized ? 'Servicio no inicializado' : 'No hay preguntas cargadas';
      console.error('Error en findBestMatchingQuestion:', errorMsg);
      throw new Error('El servicio de chat no está inicializado correctamente. Por favor, intente nuevamente.');
    }

    try {
      console.log('\n=== Iniciando búsqueda de coincidencia ===');
      console.log(`Total de preguntas cargadas: ${this.questionsData.length}`);
      
      // Normalizar la pregunta del usuario
      const normalizedUserQuestion = this.normalizeText(userQuestion);
      console.log(`Pregunta original: "${userQuestion}"`);
      console.log(`Pregunta normalizada: "${normalizedUserQuestion}"`);
      
      // Preparar las preguntas normalizadas para la comparación
      const normalizedQuestions = this.questionsData.map((q, index) => {
        const normalized = this.normalizeText(q.question);
        return {
          original: q,
          normalized,
          index
        };
      });
      
      // Mostrar las primeras 3 preguntas normalizadas para depuración
      console.log('\nPrimeras 3 preguntas normalizadas:');
      normalizedQuestions.slice(0, 3).forEach((q, i) => {
        console.log(`[${i}] ${q.normalized}`);
      });
      
      // Obtener solo los textos normalizados para la búsqueda
      const questionTexts = normalizedQuestions.map(q => q.normalized);
      
      // Encontrar la mejor coincidencia
      console.log('\nBuscando coincidencias...');
      const matches = findBestMatch(normalizedUserQuestion, questionTexts);
      const bestMatch = matches.bestMatch;
      
      // Umbral ajustado para coincidencias
      const threshold = 0.3;

      // Mostrar las 3 mejores coincidencias
      console.log('\nMejores coincidencias:');
      matches.ratings
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3)
        .forEach((match, i) => {
          console.log(`[${i + 1}] "${match.target}" - Score: ${match.rating.toFixed(4)}`);
        });

      console.log('\n--- Resultado ---');
      console.log(`Mejor coincidencia: "${bestMatch.target}"`);
      console.log(`Puntuación: ${bestMatch.rating.toFixed(4)}`);
      console.log(`Umbral mínimo: ${threshold}`);

      // Si la mejor coincidencia está por debajo del umbral, devolver respuesta por defecto
      if (bestMatch.rating < threshold) {
        console.log('❌ No se encontró una coincidencia suficientemente buena');
        return {
          answer: "Lo siento, no te he entendido. ¿Podrías reformular tu pregunta de otra manera?",
          question: userQuestion,
          score: bestMatch.rating,
          found: false
        };
      }

      // Encontrar la pregunta original que coincide
      const matchedQuestion = normalizedQuestions.find(
        q => q.normalized === bestMatch.target
      )?.original;

      if (!matchedQuestion) {
        console.error('❌ No se pudo encontrar la pregunta original para la mejor coincidencia');
        return {
          answer: "Lo siento, hubo un error al procesar tu pregunta. Por favor, inténtalo de nuevo.",
          question: userQuestion,
          score: bestMatch.rating,
          found: false
        };
      }

      console.log('✅ ¡Coincidencia encontrada!');
      return {
        answer: matchedQuestion.answer,
        question: matchedQuestion.question, // Usar la pregunta original
        score: bestMatch.rating,
        found: true
      };
    } catch (error) {
      console.error('Error finding matching question:', error);
      throw new Error('Error al procesar la pregunta. Por favor, inténtalo de nuevo.');
    }
  }

/*   // Agregar un nuevo par pregunta-respuesta
  async addQuestion(question, answer) {
    try {
      if (!question || !answer) {
        throw new Error('Tanto la pregunta como la respuesta son requeridas');
      }

      this.questionsData.push({ question, answer });
      await this.saveQuestions();
      return { success: true, message: 'Pregunta agregada exitosamente' };
    } catch (error) {
      console.error('Error adding question:', error);
      throw new Error(`Error al agregar la pregunta: ${error.message}`);
    }
  }

  // Guardar preguntas en el archivo
  async saveQuestions() {
    try {
      await writeFile(
        config.paths.questions,
        JSON.stringify(this.questionsData, null, 2),
        'utf8'
      );
      console.log('Questions saved successfully');
    } catch (error) {
      console.error('Error saving questions:', error);
      throw new Error(`Error al guardar las preguntas: ${error.message}`);
    }
  }

  // Recargar preguntas desde el archivo
  async reloadQuestions() {
    try {
      await this.loadQuestions();
      return { success: true, message: 'Preguntas recargadas exitosamente' };
    } catch (error) {
      console.error('Error reloading questions:', error);
      throw new Error(`Error al recargar las preguntas: ${error.message}`);
    }
  } */
}

export default new ChatService();
