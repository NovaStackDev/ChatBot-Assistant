import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import hybridSearchService from '../services/HybridSearchService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initialize() {
    try {
        console.log('Loading questions data...');
        const questionsPath = path.join(__dirname, '../data/questions.json');
        const questionsData = JSON.parse(await fs.readFile(questionsPath, 'utf-8'));

        console.log('Initializing HybridSearchService...');
        console.time('Initialization Time');

        await hybridSearchService.initialize(questionsData);

        console.timeEnd('Initialization Time');
        console.log(`\nHybridSearchService initialized successfully!`);
        console.log(`Loaded ${questionsData.length} questions`);

        // Test the search with some sample queries
        const testQueries = [
            '¿Cómo abro una cuenta de ahorros?',
            '¿Cuáles son los requisitos para un préstamo?',
            '¿Qué documentos necesito para abrir una cuenta?',
            '¿Cuál es la tasa de interés actual?',
            '¿Cómo puedo contactar a servicio al cliente?'
        ];

        console.log('\nRunning test queries...');
        for (const query of testQueries) {
            console.log(`\nQuery: "${query}"`);
            const result = await hybridSearchService.search(query);

            console.log('Result:');
            console.log(`- Match Type: ${result.matchType}`);
            console.log(`- Confidence: ${(result.confidence * 100).toFixed(2)}%`);
            console.log(`- Answer: ${result.answer.substring(0, 100)}${result.answer.length > 100 ? '...' : ''}`);
        }

    } catch (error) {
        console.error('Error initializing HybridSearchService:', error);
        process.exit(1);
    }
}

// Run the initialization
initialize().catch(console.error);
