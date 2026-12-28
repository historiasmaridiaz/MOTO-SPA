'use strict';
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {X509Certificate}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const datafile=path.join(root,'private','datos.json');
const OLD_REF='biiltuvgkrwfxouursjf';
function validate(url,ref,ca){
 if(!/^[a-z0-9]{20}$/.test(ref||'')||ref===OLD_REF)throw Error('Indica la referencia del proyecto NUEVO (no la anterior).');
 const u=new URL(url||'');
 if(!['postgres:','postgresql:'].includes(u.protocol)||decodeURIComponent(u.username)!=='postgres.'+ref||!u.hostname.endsWith('.pooler.supabase.com')||u.port!=='5432'||u.pathname!=='/postgres'||!u.password)throw Error('La URL debe ser la Session pooler del proyecto nuevo indicado, puerto 5432.');
 new X509Certificate((ca||'').replace(/\\n/g,'\n'));
}
async function main(){
 const ref=process.argv[2];validate(process.env.DATABASE_URL,ref,process.env.DATABASE_CA);
 const data=JSON.parse(fs.readFileSync(datafile,'utf8'));
 const {TABLES}=require('../server/schema');
 if(Object.keys(data).length!==Object.keys(TABLES).length||Object.keys(TABLES).some(k=>!Array.isArray(data[k])))throw Error('El JSON no coincide con el esquema.');
 const {getPool}=require('../server/db');const pool=getPool();let c;
 try{
  c=await pool.connect();
  const {rows:[exists]}=await c.query("select to_regclass('gms.records') is not null as records");
  if(exists.records){const {rows:[r]}=await c.query('select count(*)::int as n from gms.records');if(r.n)throw Error('La base ya contiene registros. No se sobrescribió ningún dato.');}
  for(const f of ['01_schema.sql','03_actualizacion_v3.sql','05_actualizacion_v5.sql']){
   await c.query(fs.readFileSync(path.join(root,'supabase',f),'utf8')); console.log('Estructura aplicada:',f);
  }
 }catch(e){if(c)await c.query('rollback').catch(()=>{});throw e;}finally{if(c)c.release();await pool.end();}
 const p=spawnSync(process.execPath,['--env-file=.env',path.join(root,'scripts','import.js'),datafile],{cwd:root,stdio:'inherit'});
 if(p.status!==0)throw Error('Importación no confirmada; revisa el mensaje anterior.');
 const v=spawnSync(process.execPath,['--env-file=.env',path.join(root,'scripts','verify-new-db.js')],{cwd:root,stdio:'inherit'});
 if(v.status!==0)throw Error('La verificación de conteos no terminó correctamente.');
}
module.exports={validate};
if(require.main===module)main().catch(e=>{console.error('Preparación detenida:',e.code||e.message);process.exitCode=1;});
