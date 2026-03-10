import type { APIRoute } from 'astro';

// ── Base de datos nutricional local — sin API externa, sin costo ─────────────
const NUTRI_DB: Record<string, { calorias: string; carbohidratos: string; proteinas: string; grasas: string; azucares: string; fibra: string; sodio: string; porcion: string }> = {
  concha:       { calorias:'320 kcal', carbohidratos:'55 g', proteinas:'7 g',  grasas:'9 g',  azucares:'18 g', fibra:'1.5 g', sodio:'280 mg', porcion:'1 pieza (80g)' },
  cuerno:       { calorias:'340 kcal', carbohidratos:'48 g', proteinas:'6 g',  grasas:'14 g', azucares:'12 g', fibra:'1.2 g', sodio:'260 mg', porcion:'1 pieza (75g)' },
  donut:        { calorias:'390 kcal', carbohidratos:'50 g', proteinas:'5 g',  grasas:'18 g', azucares:'22 g', fibra:'0.8 g', sodio:'300 mg', porcion:'1 pieza (70g)' },
  polvoron:     { calorias:'460 kcal', carbohidratos:'58 g', proteinas:'5 g',  grasas:'22 g', azucares:'28 g', fibra:'1.0 g', sodio:'120 mg', porcion:'1 pieza (50g)' },
  empanada:     { calorias:'310 kcal', carbohidratos:'44 g', proteinas:'6 g',  grasas:'12 g', azucares:'14 g', fibra:'1.4 g', sodio:'240 mg', porcion:'1 pieza (90g)' },
  rosca:        { calorias:'330 kcal', carbohidratos:'52 g', proteinas:'7 g',  grasas:'10 g', azucares:'16 g', fibra:'1.3 g', sodio:'210 mg', porcion:'1 rebanada (80g)' },
  muffin:       { calorias:'380 kcal', carbohidratos:'52 g', proteinas:'6 g',  grasas:'16 g', azucares:'24 g', fibra:'1.5 g', sodio:'320 mg', porcion:'1 pieza (100g)' },
  churro:       { calorias:'370 kcal', carbohidratos:'46 g', proteinas:'5 g',  grasas:'18 g', azucares:'14 g', fibra:'0.9 g', sodio:'200 mg', porcion:'1 pieza (60g)' },
  baguette:     { calorias:'270 kcal', carbohidratos:'53 g', proteinas:'9 g',  grasas:'1.5 g',azucares:'2 g',  fibra:'2.3 g', sodio:'480 mg', porcion:'1 rebanada (60g)' },
  bolillo:      { calorias:'265 kcal', carbohidratos:'52 g', proteinas:'8 g',  grasas:'2 g',  azucares:'2 g',  fibra:'2.0 g', sodio:'450 mg', porcion:'1 pieza (80g)' },
  telera:       { calorias:'260 kcal', carbohidratos:'51 g', proteinas:'8 g',  grasas:'2 g',  azucares:'2 g',  fibra:'2.0 g', sodio:'440 mg', porcion:'1 pieza (90g)' },
  ciabatta:     { calorias:'262 kcal', carbohidratos:'50 g', proteinas:'9 g',  grasas:'3 g',  azucares:'1 g',  fibra:'2.0 g', sodio:'430 mg', porcion:'1 rebanada (60g)' },
  croissant:    { calorias:'406 kcal', carbohidratos:'46 g', proteinas:'8 g',  grasas:'21 g', azucares:'10 g', fibra:'2.0 g', sodio:'380 mg', porcion:'1 pieza (80g)' },
  hojaldre:     { calorias:'420 kcal', carbohidratos:'44 g', proteinas:'7 g',  grasas:'24 g', azucares:'8 g',  fibra:'1.5 g', sodio:'350 mg', porcion:'1 pieza (80g)' },
  milhojas:     { calorias:'390 kcal', carbohidratos:'48 g', proteinas:'6 g',  grasas:'20 g', azucares:'18 g', fibra:'1.0 g', sodio:'200 mg', porcion:'1 pieza (80g)' },
  pastel:       { calorias:'370 kcal', carbohidratos:'52 g', proteinas:'5 g',  grasas:'16 g', azucares:'32 g', fibra:'1.0 g', sodio:'280 mg', porcion:'1 rebanada (100g)' },
  tarta:        { calorias:'310 kcal', carbohidratos:'40 g', proteinas:'5 g',  grasas:'15 g', azucares:'22 g', fibra:'1.2 g', sodio:'200 mg', porcion:'1 rebanada (90g)' },
  cheesecake:   { calorias:'321 kcal', carbohidratos:'26 g', proteinas:'6 g',  grasas:'22 g', azucares:'20 g', fibra:'0.5 g', sodio:'250 mg', porcion:'1 rebanada (100g)' },
  brownie:      { calorias:'405 kcal', carbohidratos:'55 g', proteinas:'5 g',  grasas:'20 g', azucares:'38 g', fibra:'2.5 g', sodio:'180 mg', porcion:'1 pieza (60g)' },
  chocolate:    { calorias:'380 kcal', carbohidratos:'54 g', proteinas:'5 g',  grasas:'17 g', azucares:'36 g', fibra:'2.0 g', sodio:'260 mg', porcion:'1 rebanada (100g)' },
  vainilla:     { calorias:'350 kcal', carbohidratos:'52 g', proteinas:'5 g',  grasas:'14 g', azucares:'30 g', fibra:'0.5 g', sodio:'240 mg', porcion:'1 rebanada (100g)' },
  zanahoria:    { calorias:'340 kcal', carbohidratos:'48 g', proteinas:'5 g',  grasas:'15 g', azucares:'28 g', fibra:'2.0 g', sodio:'260 mg', porcion:'1 rebanada (100g)' },
  galleta:      { calorias:'480 kcal', carbohidratos:'62 g', proteinas:'6 g',  grasas:'22 g', azucares:'28 g', fibra:'1.5 g', sodio:'300 mg', porcion:'3 piezas (40g)' },
  cookie:       { calorias:'490 kcal', carbohidratos:'63 g', proteinas:'6 g',  grasas:'24 g', azucares:'32 g', fibra:'1.5 g', sodio:'280 mg', porcion:'2 piezas (40g)' },
  elote:        { calorias:'245 kcal', carbohidratos:'48 g', proteinas:'6 g',  grasas:'4 g',  azucares:'12 g', fibra:'3.0 g', sodio:'180 mg', porcion:'1 pieza (90g)' },
  clote:        { calorias:'245 kcal', carbohidratos:'48 g', proteinas:'6 g',  grasas:'4 g',  azucares:'12 g', fibra:'3.0 g', sodio:'180 mg', porcion:'1 pieza (90g)' },
  integral:     { calorias:'247 kcal', carbohidratos:'41 g', proteinas:'13 g', grasas:'4 g',  azucares:'6 g',  fibra:'7.0 g', sodio:'400 mg', porcion:'1 rebanada (30g)' },
  mantequilla:  { calorias:'410 kcal', carbohidratos:'45 g', proteinas:'7 g',  grasas:'22 g', azucares:'10 g', fibra:'1.5 g', sodio:'340 mg', porcion:'1 pieza (80g)' },
  default:      { calorias:'300 kcal', carbohidratos:'48 g', proteinas:'7 g',  grasas:'9 g',  azucares:'14 g', fibra:'2.0 g', sodio:'280 mg', porcion:'1 porcion (80g)' },
};

function getNutri(name: string) {
  const n = name.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '');

  for (const [key, val] of Object.entries(NUTRI_DB)) {
    if (key === 'default') continue;
    const keywords = key.replace(/_/g, ' ').split(' ');
    if (keywords.some(kw => n.includes(kw))) return val;
  }
  return NUTRI_DB.default;
}

export const POST: APIRoute = async ({ request }) => {
  const { productName } = await request.json();
  if (!productName) {
    return new Response(JSON.stringify({ error: 'Falta productName' }), { status: 400 });
  }
  const nutri = getNutri(productName);
  return new Response(JSON.stringify(nutri), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};