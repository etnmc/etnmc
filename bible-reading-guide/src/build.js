// Builds ../index.html from template.html, data.js, layout.js and route.js.
const fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const out=rd('template.html').replace('/*DATA*/',()=>rd('data.js')).replace('/*LAYOUT*/',()=>rd('layout.js')).replace('/*ROUTE*/',()=>rd('route.js'));
fs.writeFileSync(path.join(__dirname,'..','index.html'),out);
console.log('index.html',out.length,'bytes');
