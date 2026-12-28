'use strict';
// Production deployment from private local configuration. No secrets in CLI args.
const fs=require('node:fs');
const path=require('node:path');
const {parseEnv}=require('node:util');
const {X509Certificate}=require('node:crypto');
const {spawnSync}=require('node:child_process');
const readline=require('node:readline/promises');
const root=path.resolve(__dirname,'..');
const target='https://moto-spa-sigma.vercel.app';
const required=['DATABASE_URL','DATABASE_CA','YCLOUD_API_KEY','YCLOUD_FROM','YCLOUD_WABA_ID'];
const optional=['GMS_AUTH_SECRET','CRON_SECRET','YCLOUD_WEBHOOK_SECRET','WA_TEST_RECIPIENTS'];
function prepare(text){
 const local=parseEnv(text.replace(/^\uFEFF/,''));
 for(const k of required)if(!local[k]||/PEGAR_AQUI|YOUR-DATABASE-PASSWORD|PROJECT_REF|TU_CLAVE/.test(local[k]))throw Error('Falta configurar '+k+' en .env local.');
 try{const u=new URL(local.DATABASE_URL);if(!['postgres:','postgresql:'].includes(u.protocol)||!u.password)throw Error();}catch{throw Error('DATABASE_URL no válida.');}
 try{new X509Certificate(local.DATABASE_CA.replace(/\\n/g,'\n'));}catch{throw Error('DATABASE_CA no contiene un certificado válido.');}
 if(!/^\+\d{8,15}$/.test(local.YCLOUD_FROM))throw Error('YCLOUD_FROM no válido.');
 const values=Object.fromEntries([...required,...optional].filter(k=>local[k]).map(k=>[k,local[k]]));
 // Do not overwrite any existing optional secrets with an empty value.
 Object.assign(values,{APP_URL:target,WA_PROVIDER:'ycloud',WA_TEST_SEND_ENABLED:'true',WA_SEND_ENABLED:'false',WA_AUTO_REPLY_ENABLED:'false',WA_ALLOW_ALL_RECIPIENTS:'false',CRON_CONFIGURED:'false'});
 // The database client accepts PEM with literal backslash-n sequences.
 values.DATABASE_CA=values.DATABASE_CA.replace(/\r?\n/g,'\\n');
 return values;
}
function dotenvInput(values){
 // Every configured value here is a single line; use quotes only where needed.
 return Object.entries(values).map(([k,v])=>{
  if(/[\r\n\0]/.test(v))throw Error('Valor multilínea no soportado: '+k);
  if(/[\s#]/.test(v)){if(v.includes("'"))throw Error('Formato especial no soportado: '+k);return `${k}='${v}'`;}
  return `${k}=${v}`;
 }).join('\n')+'\n';
}
function cli(args,input){
 const win=process.platform==='win32';
 // All arguments are fixed commands/flags. Secret values travel through stdin only.
 const r=spawnSync(win?'npx.cmd':'npx',['--yes','vercel@69.8.0',...args],{cwd:root,shell:win,stdio:input===undefined?'inherit':['pipe','pipe','pipe'],input,encoding:'utf8'});
 if(r.status!==0){if(input!==undefined){console.error('Vercel no confirmó la importación. Verifica permisos y versión de CLI. No se imprimen los valores privados.');}throw Error('Falló Vercel '+args.slice(0,2).join(' ')+' (código '+(r.status??'sin iniciar')+').');}
}
async function main(){
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Necesitas Node.js 22 o posterior.');
 const values=prepare(fs.readFileSync(path.join(root,'.env'),'utf8'));
 if(process.argv.includes('--check')){console.log('Configuración local válida: '+Object.keys(values).join(', '));return;}
 console.log('Proyecto destino: '+target+'\nNo se enviarán mensajes ni se modificará la base de datos durante la instalación.');
 console.log('Selecciona el proyecto EXISTENTE que tiene ese dominio. No crees otro proyecto. Inicia sesión si Vercel lo solicita.');
 cli(['link']);
 const link=JSON.parse(fs.readFileSync(path.join(root,'.vercel','project.json'),'utf8'));
 console.log('Proyecto vinculado: '+(link.projectName||link.projectId));
 const rl=readline.createInterface({input:process.stdin,output:process.stdout});
 let ok;try{ok=await rl.question('Confirma que pertenece a '+target+' y que autorizas actualizar sus variables de producción y publicar (SI): ');}finally{rl.close();}
 if(ok.trim().toUpperCase()!=='SI'){console.log('Cancelado. No se importaron variables.');return;}
 console.log('Registrando configuración de producción (sin mostrar valores)...');
 cli(['env','set','--file','-','--environment','production','--type','secret','--force'],dotenvInput(values));
 console.log('Variables registradas. Desplegando el código (el archivo .env se excluye)...');
 cli(['deploy','--prod','--yes']);
 console.log('Despliegue confirmado por Vercel. Abre '+target+' e intenta iniciar sesión.');
 console.log('Webhook, plantillas aprobadas y Cron se verifican por separado. Envío general desactivado.');
}
module.exports={prepare,dotenvInput};
if(require.main===module)main().catch(e=>{console.error(e.code==='ENOENT'?'Falta el archivo .env privado o el enlace de Vercel.':e.message);process.exitCode=1;});
