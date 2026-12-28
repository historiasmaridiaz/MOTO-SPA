'use strict';
const fs=require('node:fs'),path=require('node:path');
const {getPool}=require('../server/db');
(async()=>{
 const expected=JSON.parse(fs.readFileSync(path.join(__dirname,'../private/datos.json'),'utf8'));
 const pool=getPool();try{
 const {rows}=await pool.query('select table_name,count(*)::int as n from gms.records group by table_name');
 const actual=Object.fromEntries(rows.map(r=>[r.table_name,r.n]));
 let mismatches=0;for(const [k,v] of Object.entries(expected)){if(v.length!==(actual[k]||0)){console.log('Diferencia:',k,'Excel',v.length,'Supabase',actual[k]||0);mismatches++;}}
 for(const k of Object.keys(actual))if(!(k in expected)){console.log('Tabla adicional:',k);mismatches++;}
 console.log('Total Supabase:',rows.reduce((s,r)=>s+r.n,0),'| Total Excel:',Object.values(expected).reduce((s,r)=>s+r.length,0));
 if(mismatches)throw Error('Hay diferencias de conteos. No se modificaron registros durante la verificación.');
 console.log('Conteos correctos para todas las tablas.');
 }finally{await pool.end();}
})().catch(e=>{console.error('Verificación:',e.code||e.message);process.exitCode=1;});
