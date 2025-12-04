import express from 'express';  
import cors from 'cors';  
import multer from 'multer';  
import conversionRoutes from './routes/conversion';  
import detectPlaceholdersHandler from './routes/detect-placeholders';  
import generateContentHandler from './routes/generate-content';
  
const app = express();  
const PORT = 3001;  
  
const upload = multer({   
    storage: multer.memoryStorage(),  
    limits: { fileSize: 10 * 1024 * 1024 }  
});  
  
// Middleware para CORS
app.use(cors());  

// Middleware para JSON (rutas sin archivos)  
app.use(express.json({ limit: '10mb' }));  

// Middleware para form-urlencoded (para campos de texto en FormData)
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  
// Ruta para JSON sin archivos  
app.post('/api/convert', conversionRoutes);  
  
// Ruta para con archivos (template)  
app.post('/api/convert-with-template', upload.single('template'), conversionRoutes);  

// Ruta para detectar placeholders en el template
app.post('/api/detect-placeholders', upload.single('template'), detectPlaceholdersHandler);

// Ruta para generar contenido con IA
app.post('/api/generate-content', generateContentHandler);
  
app.listen(PORT, () => {  
    console.log(`API running on http://localhost:${PORT}`);  
});