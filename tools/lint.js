/* REST AREA · tools/lint.js
   Reads every script in index.html's order as one shared global scope and lists:
   - a name used that nothing defines (a typo there throws only when its line runs),
   - the plain mistakes: a key twice in one object, code after a return, x=x, a
     case twice, a const assigned, NaN compared, a typeof misspelt,
   - code hidden inside a line comment: a `// (note)` put partway along a line
     swallows everything after it (round 42), and twice it took real things with
     it (the velvet room's champagne table, Lake Street's fire rings),
   - with UNUSED=1, locals that are never read (dead code; a call kept only for
     what it does, a makeDoor or a roof, is meant).
     NODE_PATH=/opt/node22/lib/node_modules node tools/lint.js [js/file.js ...]
   Exit code 1 if anything but unused locals is found. */
const fs=require("fs"), path=require("path"), { createRequire }=require("module");
const ROOT=path.resolve(__dirname, "..");
const R=createRequire(require.resolve("eslint"));
const { Linter }=require("eslint"), espree=R("espree"), escope=R("eslint-scope");
const order=[...fs.readFileSync(path.join(ROOT, "index.html"), "utf8").matchAll(/<script src="(js\/[^"]+)"/g)].map(m=>m[1]);
// what the browser gives every script
const BROWSER="window document console performance localStorage sessionStorage location navigator setTimeout clearTimeout setInterval clearInterval "+
  "requestAnimationFrame cancelAnimationFrame addEventListener removeEventListener innerWidth innerHeight devicePixelRatio matchMedia Image Audio "+
  "AudioContext webkitAudioContext OfflineAudioContext Blob URL fetch alert getComputedStyle screen history KeyboardEvent MouseEvent Event "+
  "HTMLCanvasElement OffscreenCanvas ImageData Path2D WebGLRenderingContext WebGL2RenderingContext structuredClone queueMicrotask THREE";
const G={}; for(const n of BROWSER.split(/\s+/)) G[n]="readonly";
const src={};
for(const f of order){
  src[f]=fs.readFileSync(path.join(ROOT, f), "utf8");
  const sm=escope.analyze(espree.parse(src[f], {ecmaVersion:"latest", sourceType:"script", range:true}), {ecmaVersion:2022, sourceType:"script"});
  for(const v of sm.globalScope.variables) G[v.name]="writable";
  for(const m of src[f].matchAll(/window\.([A-Za-z_$][\w$]*)\s*=/g)) G[m[1]]="writable";
}
const RULES={"no-undef":"error", "no-dupe-keys":"error", "no-unreachable":"error", "no-self-assign":"error", "no-dupe-else-if":"error",
  "no-duplicate-case":"error", "no-func-assign":"error", "no-const-assign":"error", "use-isnan":"error", "no-unsafe-negation":"error",
  "no-compare-neg-zero":"error", "no-sparse-arrays":"error", "valid-typeof":"error"};
if(process.env.UNUSED) RULES["no-unused-vars"]=["warn", {vars:"local", args:"none", caughtErrors:"none"}];
// a line comment that holds code: a call with a colour, a mesh, a collider, one statement after another, or a builder's call
const CODE=[/new T\./, /\b[A-Za-z_]\w*\([^)]*"#[0-9a-fA-F]{3,6}"/, /\baddCol\(/, /\)\s*;\s*[A-Za-z_$][\w$.]*\s*\(/, /\b(const|let)\s+\w+\s*=.*;/, /\bfor\s*\(.*\)\s*\{/,
  /\b[A-Z][A-Za-z]{0,2}\([^()]*(\([^()]*\)[^()]*)*\)\s*;\s*$/,   // (a short builder call to the end of the line: B(...); C(...); LB(...);)
  /[\w\]]\.[\w.]+\s*=[^=;]+;/];   // (an assignment to a member, a bone's turn: round 67 lost one, B[J.hpL].rotation.x=...;)
const want=process.argv.slice(2).map(f=>path.normalize(f));
const L=new Linter({configType:"flat"});
let errs=0, warns=0;
for(const f of order){
  if(want.length && !want.includes(path.normalize(f))) continue;
  for(const m of L.verify(src[f], [{languageOptions:{ecmaVersion:"latest", sourceType:"script", globals:G}, rules:RULES}], f)){
    console.log(f+":"+m.line+"  "+(m.ruleId||"parse")+"  "+m.message); if(m.severity===2) errs++; else warns++; }
  for(const c of espree.parse(src[f], {ecmaVersion:"latest", comment:true, loc:true}).comments)
    if(c.type==="Line" && CODE.some(p=>p.test(c.value))){ console.log(f+":"+c.loc.start.line+"  code-in-comment  //"+c.value.slice(0, 120)); errs++; }
}
console.log(errs ? errs+" problems"+(warns ? ", "+warns+" unused" : "") : "clean"+(warns ? " ("+warns+" unused locals)" : ""));
process.exitCode=errs ? 1 : 0;
