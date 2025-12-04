import "../setup-jsdom";  
import * as fs from "fs";  
import { Request, Response } from 'express';  
import { patchDocument, PatchType, MarkdownPatchProcessor } from "docx";  
  
// Interfaz para campos con estructura completa  
interface FieldData {  
    originalValue: string;  
    generatedValue?: string;  
    isPrompt: boolean;  
}  
  
// Image resolver function  
async function resolveImageFromUrl(url: string): Promise<{ image: Buffer; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" }> {  
    try {  
        const response = await fetch(url);  
        if (!response.ok) {  
            throw new Error(`HTTP error! status: ${response.status}`);  
        }  
          
        const buffer = await response.arrayBuffer();  
          
        // Determinar tipo basado en la URL o headers  
        const contentType = response.headers.get('content-type');  
        let type: "jpg" | "png" | "gif" | "bmp" = "png";  
          
        if (contentType?.includes('jpeg') || url.includes('.jpg') || url.includes('.jpeg')) {  
            type = "jpg";  
        } else if (contentType?.includes('png') || url.includes('.png')) {  
            type = "png";  
        } else if (contentType?.includes('gif') || url.includes('.gif')) {  
            type = "gif";  
        } else if (contentType?.includes('bmp') || url.includes('.bmp')) {  
            type = "bmp";  
        }  
          
        return {  
            image: Buffer.from(buffer),  
            width: 400,  
            height: 300,  
            type  
        };  
    } catch (error) {  
        console.warn(`Failed to resolve image: ${url}`, error);  
        throw error;  
    }  
}  
  
export default async function handler(req: Request, res: Response) {  
    try {  
        const templateBuffer = req.file?.buffer;  
          
        // Parsear fields correctamente (JSON string vs objeto)  
        let fields: Record<string, FieldData>;  
        if (typeof req.body.fields === 'string') {  
            fields = JSON.parse(req.body.fields);  
        } else {  
            fields = req.body.fields;  
        }  
  
        if (!fields) {  
            return res.status(400).json({ error: 'Missing fields', message: 'Fields are required for conversion' });  
        }  
  
        // Construir markdownPatches dinámicamente - exactamente como el demo  
        const markdownPatches: Record<string, any> = {};  
          
        for (const [placeholderId, field] of Object.entries(fields)) {  
            const content = field.isPrompt && field.generatedValue   
                ? field.generatedValue   
                : field.originalValue;  
                  
            if (content && content.trim().length > 0) {  
                markdownPatches[placeholderId] = {  
                    type: PatchType.DOCUMENT,  
                    markdownContent: content.trim(),  
                    imageResolver: resolveImageFromUrl  
                };  
            }  
        }  
  
        // Verificar que hay patches para procesar  
        if (Object.keys(markdownPatches).length === 0) {  
            return res.status(400).json({ error: 'No content to patch', message: 'All fields are empty' });  
        }  
  
        console.log(`Processing ${Object.keys(markdownPatches).length} patches using batch processing`);  
  
        // Usar processMarkdownPatches exactamente como el demo  
        const processor = new MarkdownPatchProcessor();  
        const docPatches = await processor.processMarkdownPatches(markdownPatches);  
  
        console.log(`Applying ${Object.keys(docPatches).length} patches to document`);  
          
        const result = await patchDocument({  
            outputType: "nodebuffer",  
            data: templateBuffer || fs.readFileSync("./template.docx"),  
            patches: docPatches  
        });  
  
        console.log("Document generated successfully");  
  
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');  
        res.setHeader('Content-Disposition', 'attachment; filename=converted.docx');  
        res.send(result);  
          
    } catch (error) {  
        console.error("Conversion error:", error);  
        res.status(500).json({   
            error: 'Conversion failed',   
            details: error instanceof Error ? error.message : 'Unknown error'   
        });  
    }  
}