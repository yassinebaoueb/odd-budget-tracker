import fs from 'fs';
import path from 'path';
import readline from 'readline';

// Governorate Code to ID mapping (based on supabase/seed.sql order)
const govMapping = {
  '11': 1,  // Tunis
  '12': 2,  // Ariana
  '13': 3,  // Ben Arous
  '14': 4,  // Manouba
  '21': 5,  // Nabeul
  '22': 6,  // Zaghouan
  '23': 7,  // Bizerte
  '31': 8,  // Béja
  '32': 9,  // Jendouba
  '33': 10, // Le Kef
  '34': 11, // Siliana
  '41': 12, // Sousse
  '42': 13, // Monastir
  '43': 14, // Mahdia
  '51': 15, // Sfax
  '61': 16, // Kairouan
  '62': 17, // Kasserine
  '63': 18, // Sidi Bouzid
  '71': 19, // Gabès
  '72': 20, // Médenine
  '73': 21, // Tataouine
  '81': 22, // Gafsa
  '82': 23, // Tozeur
  '83': 24  // Kébili
};

const expensesCsv = 'c:\\\\Users\\\\LENOVO\\\\Desktop\\\\projet stage\\\\Dépenses (Expenditures)\\\\Budget2021_details_depenses(Depenses2021) (1).csv';
const revenuesCsv = 'c:\\\\Users\\\\LENOVO\\\\Desktop\\\\projet stage\\\\recettes\\\\Budget2021_details_Recettes(Recettes2021).csv';

const municipalities = new Map(); // code_ins -> { code_ins, name_ar, gov_id }
const budgetCodes = new Map(); // code -> { code, name_ar, type }

function cleanString(str) {
  if (!str) return '';
  return str.trim().replace(/'/g, "''"); // Escape single quotes for SQL
}

async function parseExpenses() {
  const fileStream = fs.createReadStream(expensesCsv, { encoding: 'utf-8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  
  let isHeader = true;
  for await (const line of rl) {
    if (isHeader) { isHeader = false; continue; }
    
    const columns = line.split(';');
    if (columns.length < 13) continue;
    
    const codeIns = cleanString(columns[0]);
    const nameAr = cleanString(columns[1]);
    const govCode = cleanString(columns[2]);
    const govId = govMapping[govCode];
    
    const budgetCode = cleanString(columns[11]);
    const budgetNameAr = cleanString(columns[12]);
    
    if (codeIns && !municipalities.has(codeIns)) {
      municipalities.set(codeIns, { code_ins: codeIns, name_ar: nameAr, gov_id: govId });
    }
    
    if (budgetCode && !budgetCodes.has(budgetCode)) {
      budgetCodes.set(budgetCode, { code: budgetCode, name_ar: budgetNameAr, type: 'expense' });
    }
  }
}

async function parseRevenues() {
  const fileStream = fs.createReadStream(revenuesCsv, { encoding: 'utf-8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  
  let isHeader = true;
  for await (const line of rl) {
    if (isHeader) { isHeader = false; continue; }
    
    const columns = line.split(';');
    if (columns.length < 16) continue;
    
    const codeIns = cleanString(columns[0]);
    const nameAr = cleanString(columns[1]);
    const govCode = cleanString(columns[3]); // Note: in revenues, govCode is index 3
    const govId = govMapping[govCode];
    
    const budgetCode = cleanString(columns[14]);
    const budgetNameAr = cleanString(columns[15]);
    
    if (codeIns && !municipalities.has(codeIns)) {
      municipalities.set(codeIns, { code_ins: codeIns, name_ar: nameAr, gov_id: govId });
    }
    
    if (budgetCode && !budgetCodes.has(budgetCode)) {
      budgetCodes.set(budgetCode, { code: budgetCode, name_ar: budgetNameAr, type: 'revenue' });
    }
  }
}

async function generateSql() {
  console.log('Parsing Expenses CSV...');
  await parseExpenses();
  console.log('Parsing Revenues CSV...');
  await parseRevenues();
  
  console.log(`Found ${municipalities.size} unique municipalities.`);
  console.log(`Found ${budgetCodes.size} unique budget codes.`);
  
  const sqlFile = 'c:\\\\Users\\\\LENOVO\\\\Desktop\\\\odd-budget-tracker\\\\supabase\\\\seed_data.sql';
  
  let sqlContent = `-- Auto-generated seed data from 2021 CSVs\n`;
  sqlContent += `-- Extracted ${municipalities.size} Municipalities and ${budgetCodes.size} Budget Codes\n\n`;
  
  // Municipalities
  sqlContent += `INSERT INTO public.municipalities (municipality_code, name_ar, governorate_id) VALUES\n`;
  const munArray = Array.from(municipalities.values()).filter(m => m.gov_id); // Ensure valid gov
  munArray.forEach((m, idx) => {
    sqlContent += `  ('${m.code_ins}', '${m.name_ar}', ${m.gov_id})${idx === munArray.length - 1 ? ';' : ','}\n`;
  });
  
  sqlContent += `\n\n`;
  
  // Budget Codes
  sqlContent += `INSERT INTO public.budget_codes (code, name_ar, type) VALUES\n`;
  const codeArray = Array.from(budgetCodes.values());
  codeArray.forEach((c, idx) => {
    sqlContent += `  ('${c.code}', '${c.name_ar}', '${c.type}')${idx === codeArray.length - 1 ? ';' : ','}\n`;
  });
  
  fs.writeFileSync(sqlFile, sqlContent);
  console.log(`Successfully generated SQL seed file at: ${sqlFile}`);
}

generateSql().catch(console.error);
