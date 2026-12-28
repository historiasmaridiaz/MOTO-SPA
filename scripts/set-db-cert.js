'use strict';
const fs=require('node:fs'),path=require('node:path');const {X509Certificate}=require('node:crypto');
try{
 const pem=fs.readFileSync(process.argv[2]||'supabase-ca.crt','utf8').trim();new X509Certificate(pem);
 const file=path.join(__dirname,'../.env');const old=fs.readFileSync(file,'utf8');
 const line='DATABASE_CA="'+pem.replace(/\r?\n/g,'\\n')+'"';
 const text=old.replace(/^DATABASE_CA=.*$/m,line);if(text===old&&!old.includes(line))throw Error('Falta DATABASE_CA en .env.');
 fs.writeFileSync(file,text,{mode:0o600});console.log('Certificado PEM guardado. No se modificó DATABASE_URL.');
}catch(e){console.error('Certificado no configurado:',e.code||e.name);process.exitCode=1;}
