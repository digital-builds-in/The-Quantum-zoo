'use strict';
/* loads the page's own scripts into one sandbox, so tests run the shipped code */
const fs=require('fs'),vm=require('vm'),path=require('path');
const js=f=>fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8');
function sandbox(files){const c={console,Math,Float64Array,Float32Array,Int8Array};vm.createContext(c);for(const f of files)vm.runInContext(js(f),c,{filename:f});return c}
/* one top-level declaration cut out of a file that also holds page code */
function cut(file,start,end){const s=js(file),a=s.indexOf(start),b=s.indexOf(end,a);if(a<0||b<0)throw new Error('not found in '+file+': '+start);return s.slice(a,b)}
module.exports={js,sandbox,cut};
