const fs = require('fs');
const base = 'apps/web/src/components/game/creative-lab/data';
const files = ['divergentPrompts.ts','reframingPrompts.ts','combinationPrompts.ts','questioningPrompts.ts','narrativePrompts.ts','aestheticPrompts.ts'];
const bands = ['3-5','5-7','8-10','11-13','14-17'];
let allOk = true;
files.forEach(f => {
  const c = fs.readFileSync(base + '/' + f, 'utf8');
  const missing = bands.filter(b => !c.includes("ageBand: '" + b + "'"));
  if (missing.length) {
    console.log('MISSING bands in ' + f + ': ' + missing.join(', '));
    allOk = false;
  } else {
    const counts = bands.map(b => b + ':' + (c.match(new RegExp("ageBand: '" + b + "'", 'g')) || []).length);
    console.log(f + ' [' + counts.join(' ') + ']');
  }
});
if (allOk) console.log('\nAll age bands covered in all files!');

