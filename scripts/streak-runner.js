/**
 * AI-e-commerce — Autonomous Daily Streak Runner (GitStreak Engine)
 * Runs daily at 12:00 PM IST (12:00 IST / 06:30 UTC)
 * Executes 6 semantic commits per day across domain modules, validators,
 * commerce utilities, controllers, unit tests, and milestone documentation.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_ACTOR = process.env.GITHUB_ACTOR || 'gitstreak-bot';
const COMMITS_PER_DAY = Math.max(1, Math.min(10, parseInt(process.env.COMMITS_PER_DAY || '6', 10)));
const FORCE_RUN = process.env.FORCE_RUN === 'true' || process.env.INPUT_FORCE === 'true';

const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
];

function runCmd(command, cwd = process.cwd()) {
  try {
    return execSync(command, { cwd, encoding: 'utf-8', stdio: 'pipe' });
  } catch (err) {
    const stdout = err.stdout ? err.stdout.toString() : '';
    const stderr = err.stderr ? err.stderr.toString() : '';
    throw new Error(`Command failed: ${command}\nOutput: ${stdout}\nError: ${stderr}`);
  }
}

function getCurrentDateIST() {
  const now = new Date();
  const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(utcTime + istOffset);
  return istDate.toISOString().split('T')[0];
}

function toPascalCase(str) {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
    .replace(/^[a-z]/, m => m.toUpperCase()) || 'CommerceModule';
}

async function callGemini({ apiKey, prompt, systemInstruction }) {
  for (const model of GEMINI_MODELS) {
    try {
      return await makeGeminiRequest(model, apiKey, prompt, systemInstruction);
    } catch (err) {
      console.warn(`[Gemini] ${model} attempt failed: ${err.message}. Trying next fallback...`);
    }
  }
  throw new Error('All Gemini model endpoints failed.');
}

function makeGeminiRequest(model, apiKey, prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
      generationConfig: {
        temperature: 0.2,
        topP: 0.8,
        maxOutputTokens: 8192
      }
    });

    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      port: 443,
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 30000
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const json = JSON.parse(data);
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) resolve(text);
            else reject(new Error('Empty Gemini response payload'));
          } catch (e) {
            reject(new Error(`Failed to parse Gemini JSON: ${e.message}`));
          }
        } else {
          reject(new Error(`Gemini API HTTP ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini API request timed out after 30s'));
    });

    req.write(payload);
    req.end();
  });
}

function parseLenientJson(rawText) {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  try { return JSON.parse(trimmed); } catch {}

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1].trim()); } catch {}
  }

  const start = trimmed.indexOf('[');
  const end = trimmed.lastIndexOf(']');
  if (start !== -1 && end > start) {
    const sub = trimmed.substring(start, end + 1).replace(/,\s*([\]}])/g, '$1');
    try { return JSON.parse(sub); } catch {}
  }

  return null;
}

// ----------------- AUTONOMOUS 6-COMMIT RESILIENT CODE GENERATOR -----------------
function generateResilientDayCode({ projectName, dayNumber, totalDays, milestone, commitsCount }) {
  const slug = (milestone || `day_${dayNumber}_commerce_feature`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36) || `commerce_day_${dayNumber}`;
  const className = toPascalCase(slug);
  const safeMilestone = String(milestone || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  const commits = [];

  // Commit 1: Core E-commerce Feature Module
  commits.push({
    message: `feat(day-${dayNumber}): implement ${slug} core commerce module`,
    files: [
      {
        path: `src/features/${slug}.js`,
        content: [
          `/**`,
          ` * ${projectName} - Day ${dayNumber} of ${totalDays}`,
          ` * Milestone: ${milestone}`,
          ` */`,
          ``,
          `const { validate${className}Input } = require('../validators/${slug}Validator');`,
          `const { calculateLineTotal, normalizeSku } = require('../utils/${slug}Utils');`,
          ``,
          `class ${className} {`,
          `  constructor(config = {}) {`,
          `    this.config = config;`,
          `    this.day = ${dayNumber};`,
          `    this.name = '${safeMilestone}';`,
          `    this.createdAt = new Date().toISOString();`,
          `    this.status = 'active';`,
          `  }`,
          ``,
          `  async execute(items = [], options = {}) {`,
          `    const list = Array.isArray(items) ? items : [items];`,
          `    const processed = list.map((item, index) => {`,
          `      const validation = validate${className}Input(item);`,
          `      const sku = item && item.sku ? normalizeSku(item.sku) : \`SKU-${dayNumber}-\${index + 1}\`;`,
          `      const total = calculateLineTotal(item && item.price, item && item.quantity, options.discountPct);`,
          `      return {`,
          `        sku,`,
          `        total,`,
          `        valid: validation.valid,`,
          `        errors: validation.errors,`,
          `        feature: '${slug}'`,
          `      };`,
          `    });`,
          ``,
          `    const subtotal = Number(processed.reduce((acc, row) => acc + row.total, 0).toFixed(2));`,
          `    return {`,
          `      success: true,`,
          `      day: this.day,`,
          `      feature: '${slug}',`,
          `      itemCount: processed.length,`,
          `      subtotal,`,
          `      items: processed,`,
          `      timestamp: new Date().toISOString()`,
          `    };`,
          `  }`,
          `}`,
          ``,
          `module.exports = { ${className} };`,
          ``
        ].join('\n')
      }
    ]
  });

  // Commit 2: Input Validator & Commerce Schema
  if (commitsCount >= 2) {
    commits.push({
      message: `feat(day-${dayNumber}): add schema validator for ${slug}`,
      files: [
        {
          path: `src/validators/${slug}Validator.js`,
          content: [
            `/**`,
            ` * ${projectName} - Schema Validator for Day ${dayNumber}`,
            ` * Milestone: ${milestone}`,
            ` */`,
            ``,
            `function validate${className}Input(input) {`,
            `  const errors = [];`,
            `  if (!input || typeof input !== 'object' || Array.isArray(input)) {`,
            `    return { valid: false, errors: ['Item payload must be a plain object'] };`,
            `  }`,
            `  if (input.price !== undefined && (typeof input.price !== 'number' || Number.isNaN(input.price) || input.price < 0)) {`,
            `    errors.push('Price must be a non-negative number');`,
            `  }`,
            `  if (input.quantity !== undefined && (!Number.isInteger(input.quantity) || input.quantity < 0)) {`,
            `    errors.push('Quantity must be a non-negative integer');`,
            `  }`,
            `  return { valid: errors.length === 0, errors };`,
            `}`,
            ``,
            `module.exports = { validate${className}Input };`,
            ``
          ].join('\n')
        }
      ]
    });
  }

  // Commit 3: Pricing & SKU Utilities
  if (commitsCount >= 3) {
    commits.push({
      message: `feat(day-${dayNumber}): add pricing and SKU utilities for ${slug}`,
      files: [
        {
          path: `src/utils/${slug}Utils.js`,
          content: [
            `/**`,
            ` * ${projectName} - Commerce Utilities for Day ${dayNumber}`,
            ` * Milestone: ${milestone}`,
            ` */`,
            ``,
            `function normalizeSku(sku = '') {`,
            `  return String(sku).trim().toUpperCase().replace(/\\s+/g, '-');`,
            `}`,
            ``,
            `function calculateLineTotal(price = 0, quantity = 1, discountPct = 0) {`,
            `  const safePrice = Math.max(0, Number(price) || 0);`,
            `  const safeQty = Math.max(0, Number(quantity) || 0);`,
            `  const safeDiscount = Math.max(0, Math.min(100, Number(discountPct) || 0));`,
            `  const gross = safePrice * safeQty;`,
            `  const net = gross * (1 - safeDiscount / 100);`,
            `  return Number(net.toFixed(2));`,
            `}`,
            ``,
            `module.exports = { normalizeSku, calculateLineTotal };`,
            ``
          ].join('\n')
        }
      ]
    });
  }

  // Commit 4: Controller Handler
  if (commitsCount >= 4) {
    commits.push({
      message: `feat(day-${dayNumber}): add controller handler for ${slug}`,
      files: [
        {
          path: `src/controllers/${slug}Controller.js`,
          content: [
            `/**`,
            ` * ${projectName} - Controller Handler for Day ${dayNumber}`,
            ` * Milestone: ${milestone}`,
            ` */`,
            `const { ${className} } = require('../features/${slug}');`,
            ``,
            `class ${className}Controller {`,
            `  constructor(config = {}) {`,
            `    this.service = new ${className}(config);`,
            `  }`,
            ``,
            `  async handleRequest(req = {}) {`,
            `    try {`,
            `      const items = req.items || req.body?.items || [];`,
            `      const options = req.options || req.body?.options || {};`,
            `      const data = await this.service.execute(items, options);`,
            `      return { statusCode: 200, data };`,
            `    } catch (err) {`,
            `      return { statusCode: 500, error: err.message || 'Commerce controller error' };`,
            `    }`,
            `  }`,
            `}`,
            ``,
            `module.exports = { ${className}Controller };`,
            ``
          ].join('\n')
        }
      ]
    });
  }

  // Commit 5: Automated Unit Test Suite
  if (commitsCount >= 5) {
    commits.push({
      message: `test(day-${dayNumber}): add unit test suite for ${slug}`,
      files: [
        {
          path: `tests/${slug}.test.js`,
          content: [
            `/**`,
            ` * Automated Test Suite for Day ${dayNumber}: ${milestone}`,
            ` */`,
            `const test = require('node:test');`,
            `const assert = require('node:assert/strict');`,
            `const { ${className} } = require('../src/features/${slug}');`,
            `const { ${className}Controller } = require('../src/controllers/${slug}Controller');`,
            `const { normalizeSku, calculateLineTotal } = require('../src/utils/${slug}Utils');`,
            ``,
            `test('Day ${dayNumber} ${className} processes items and calculates subtotal', async () => {`,
            `  const service = new ${className}();`,
            `  const res = await service.execute([{ sku: ' shoe blk ', price: 50, quantity: 2 }], { discountPct: 10 });`,
            `  assert.equal(res.success, true);`,
            `  assert.equal(res.day, ${dayNumber});`,
            `  assert.equal(res.itemCount, 1);`,
            `  assert.equal(res.items[0].sku, 'SHOE-BLK');`,
            `  assert.equal(res.items[0].valid, true);`,
            `  assert.equal(res.subtotal, 90);`,
            `});`,
            ``,
            `test('Day ${dayNumber} ${className}Controller returns 200', async () => {`,
            `  const controller = new ${className}Controller();`,
            `  const res = await controller.handleRequest({ items: [{ sku: 'hat-01', price: 20, quantity: 1 }] });`,
            `  assert.equal(res.statusCode, 200);`,
            `  assert.equal(res.data.subtotal, 20);`,
            `});`,
            ``,
            `test('Day ${dayNumber} utilities normalize SKUs and clamp discounts', () => {`,
            `  assert.equal(normalizeSku('  tee xl '), 'TEE-XL');`,
            `  assert.equal(calculateLineTotal(100, 1, 150), 0);`,
            `});`,
            ``
          ].join('\n')
        }
      ]
    });
  }

  // Commit 6: Milestone Report & Documentation
  if (commitsCount >= 6) {
    commits.push({
      message: `docs(day-${dayNumber}): record milestone report and API spec for Day ${dayNumber}`,
      files: [
        {
          path: `docs/milestones/day-${dayNumber}.md`,
          content: [
            `# Milestone Report: Day ${dayNumber} of ${totalDays}`,
            `## ${milestone}`,
            ``,
            `- **Timestamp**: ${new Date().toISOString()}`,
            `- **Commits Recorded Today**: ${commitsCount}`,
            `- **Schedule**: 12:00 PM IST (12:00 IST / 06:30 UTC)`,
            `- **Status**: Completed`,
            ``,
            `### Delivered Today`,
            `- Core commerce module in \`src/features/${slug}.js\``,
            `- Schema validator in \`src/validators/${slug}Validator.js\``,
            `- Pricing & SKU utilities in \`src/utils/${slug}Utils.js\``,
            `- Controller handler in \`src/controllers/${slug}Controller.js\``,
            `- Automated unit tests in \`tests/${slug}.test.js\``,
            `- Milestone documentation in \`docs/milestones/day-${dayNumber}.md\``
          ].join('\n') + '\n'
        }
      ]
    });
  }

  return commits.slice(0, commitsCount);
}

// ----------------- MAIN RUNNER -----------------
async function main() {
  console.log('========================================================================');
  console.log('🛒 AI-E-COMMERCE — AUTONOMOUS DAILY STREAK RUNNER');
  console.log('⏰ Daily Schedule: 12:00 PM IST (12:00 IST / 06:30 UTC)');
  console.log('========================================================================');

  const workingDir = process.cwd();
  const stateFile = path.join(workingDir, '.gitstreak', 'state.json');

  if (!fs.existsSync(stateFile)) {
    throw new Error(`.gitstreak/state.json not found at ${stateFile}`);
  }

  const state = JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
  const todayIst = getCurrentDateIST();

  console.log(`📅 Current Date (IST): ${todayIst}`);
  console.log(`🔍 Last Completed Date: ${state.lastRunDate || 'None'}`);

  if (state.lastRunDate === todayIst && !FORCE_RUN) {
    console.log(`✨ Day ${state.currentDay - 1} was already completed today (${todayIst})! Streak is preserved.`);
    console.log('To force another execution, set INPUT_FORCE=true.');
    return;
  }

  const currentDay = state.currentDay || 1;
  const totalDays = state.totalDays || 30;

  if (currentDay > totalDays && !FORCE_RUN) {
    console.log(`🎉 Project completed! All ${totalDays} days have been executed.`);
    return;
  }

  const customMilestone = process.env.INPUT_MILESTONE || process.env.MILESTONE;
  let dayMilestone = customMilestone;

  if (!customMilestone && state.plan && state.plan[currentDay - 1]) {
    dayMilestone = state.plan[currentDay - 1].title;
  } else if (!customMilestone) {
    dayMilestone = `Implement Ai E-commerce platform components for Day ${currentDay}`;
  }

  console.log(`📅 Progress: Day ${currentDay} of ${totalDays}`);
  console.log(`🎯 Today's Milestone: "${dayMilestone}"`);
  console.log(`📦 Target Commits Today: ${COMMITS_PER_DAY}`);

  let generatedCommits = null;

  if (GEMINI_API_KEY) {
    console.log(`🤖 Prompting Google Gemini AI to craft code for Day ${currentDay}...`);
    try {
      const prompt = `You are a Principal E-commerce and AI Systems Engineer.
Generate exactly ${COMMITS_PER_DAY} distinct, production-ready git commits for Day ${currentDay} of ${totalDays} of project "AI-e-commerce".
Today's Objective: "${dayMilestone}"

Requirements:
- Each commit must contain 1 or more fully written, valid, runnable Node.js code/test/markdown files for an AI E-commerce platform.
- Core capabilities: product catalog, multi-warehouse inventory, semantic search, personalized recommendations, shopping assistant, dynamic pricing, review summarization, demand forecasting, fraud scoring, checkout orchestration, marketplace payouts, REST API & analytics.
- Conventional commit message ("feat(...): ...", "test(...): ...", "docs(...): ...", "chore(...): ...").
- Return strictly a valid JSON array of objects:
[
  {
    "message": "feat(day-${currentDay}): implement ...",
    "files": [
      {
        "path": "src/features/...js",
        "content": "// valid runnable code here"
      }
    ]
  }
]`;

      const aiText = await callGemini({
        apiKey: GEMINI_API_KEY,
        prompt,
        systemInstruction: 'You generate production-quality AI E-commerce code. Output strictly a JSON array without markdown code fences.'
      });

      const parsed = parseLenientJson(aiText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        generatedCommits = parsed;
        console.log(`✅ Gemini successfully generated ${parsed.length} commit(s)!`);
      }
    } catch (aiErr) {
      console.warn(`⚠️ Gemini API notice: ${aiErr.message}`);
      console.log('🔄 Activating autonomous resilient code generator to guarantee the daily streak...');
    }
  } else {
    console.log('ℹ️ No GEMINI_API_KEY secret detected. Utilizing autonomous resilient code generator.');
  }

  if (!generatedCommits || !Array.isArray(generatedCommits) || generatedCommits.length === 0) {
    generatedCommits = generateResilientDayCode({
      projectName: state.projectName || 'Ai E-commerce platform',
      dayNumber: currentDay,
      totalDays,
      milestone: dayMilestone,
      commitsCount: COMMITS_PER_DAY
    });
    console.log(`✨ Generated ${generatedCommits.length} resilient code commit(s).`);
  }

  const committerName = process.env.GIT_AUTHOR_NAME || GITHUB_ACTOR || 'GitStreak Bot';
  const committerEmail = process.env.GIT_AUTHOR_EMAIL || `${GITHUB_ACTOR}@users.noreply.github.com`;

  runCmd(`git config user.name "${committerName}"`, workingDir);
  runCmd(`git config user.email "${committerEmail}"`, workingDir);

  for (let i = 0; i < generatedCommits.length; i++) {
    const commitData = generatedCommits[i];
    const commitMsg = commitData.message || `chore(day-${currentDay}): automated daily commit ${i + 1} of ${generatedCommits.length}`;
    const files = commitData.files || [];

    console.log(`   [${i + 1}/${generatedCommits.length}] Staging: "${commitMsg}"`);

    for (const file of files) {
      const cleanPath = (file.path || '').replace(/^\.?\/+/, '').trim();
      if (!cleanPath) continue;

      const fullFilePath = path.join(workingDir, cleanPath);
      const fileDir = path.dirname(fullFilePath);
      if (!fs.existsSync(fileDir)) fs.mkdirSync(fileDir, { recursive: true });

      fs.writeFileSync(fullFilePath, file.content || '', 'utf-8');
      console.log(`   📝 Wrote: ${cleanPath}`);
    }

    const readmePath = path.join(workingDir, 'README.md');
    if (fs.existsSync(readmePath)) {
      let readmeContent = fs.readFileSync(readmePath, 'utf-8');
      const uncheckedLine = `- [ ] **Day ${currentDay}**:`;
      const checkedLine = `- [x] **Day ${currentDay}**:`;
      if (readmeContent.includes(uncheckedLine)) {
        readmeContent = readmeContent.replace(uncheckedLine, checkedLine);
        fs.writeFileSync(readmePath, readmeContent, 'utf-8');
      }
    }

    runCmd('git add .', workingDir);
    runCmd(`git commit -m "${commitMsg.replace(/"/g, '\\"')}"`, workingDir);
    console.log(`   ✅ Committed: "${commitMsg}"`);

    if (i < generatedCommits.length - 1) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  state.currentDay = currentDay + 1;
  state.lastRunDate = todayIst;
  state.totalDays = totalDays;
  state.commitsPerDay = COMMITS_PER_DAY;
  state.totalCommitsPushed = (state.totalCommitsPushed || 0) + generatedCommits.length;
  state.status = state.currentDay > totalDays ? 'completed' : 'active';
  state.history = state.history || [];
  state.history.push({
    day: currentDay,
    milestone: dayMilestone,
    date: todayIst,
    commitsCount: generatedCommits.length
  });

  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf-8');
  runCmd('git add .gitstreak/', workingDir);
  runCmd(`git commit -m "chore(gitstreak): advance progress to Day ${state.currentDay} of ${totalDays}"`, workingDir);

  console.log('🚀 Pushing commits to GitHub remote...');
  try {
    runCmd('git push origin HEAD', workingDir);
    console.log('🎉 Successfully pushed commits to GitHub!');
  } catch (pushErr) {
    console.log('Attempting git pull --rebase and push...');
    runCmd('git pull --rebase origin HEAD', workingDir);
    runCmd('git push origin HEAD', workingDir);
    console.log('🎉 Successfully pushed commits after rebase!');
  }

  console.log('========================================================================');
  console.log(`🌟 DAY ${currentDay} COMPLETED! ${generatedCommits.length} COMMITS RECORDED!`);
  console.log('========================================================================');
}

main().catch(err => {
  console.error('❌ Streak runner fatal error:', err);
  process.exit(1);
});
