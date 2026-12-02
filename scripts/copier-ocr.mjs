// Copie dans public/ocr/ les fichiers de lecture de texte (Tesseract) : tout reste sur le site,
// les photos sont lues dans le téléphone et ne sont envoyées nulle part.
import { copyFileSync, mkdirSync } from "node:fs";
const dest = "public/ocr";
mkdirSync(dest, { recursive: true });
const fichiers = {
  "node_modules/tesseract.js/dist/worker.min.js": "worker.min.js",
  "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js": "tesseract-core-lstm.wasm.js",
  "node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js": "tesseract-core-simd-lstm.wasm.js",
  "node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js": "tesseract-core-relaxedsimd-lstm.wasm.js",
  "node_modules/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz": "fra.traineddata.gz",
  "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz": "eng.traineddata.gz",
};
for (const [de, vers] of Object.entries(fichiers)) copyFileSync(de, `${dest}/${vers}`);
console.log(`Lecture de texte : ${Object.keys(fichiers).length} fichiers copiés dans ${dest}/`);
