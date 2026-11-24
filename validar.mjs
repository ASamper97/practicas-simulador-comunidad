#!/usr/bin/env node
// Validador de prácticas de la comunidad (formato 1). Sin dependencias.
//   node validar.mjs                       → valida todas las de practicas/
//   node validar.mjs practicas/x.json …   → valida las indicadas
// Sale con código 1 si alguna tiene errores. Es lo mismo que ejecuta la CI.
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const CURSOS = ['Escuela de vuelo', 'Cámara y captura', 'Inspección', 'Obra urbana', 'Vuelo en interiores', 'Vuelo nocturno', 'Termografía', 'Inmobiliaria', 'Agricultura', 'Búsqueda y localización', 'Situaciones anómalas'];
const ESCENARIOS = ['nave-industrial'];
const FUENTES_OFICIALES = ['boe.es', 'seguridadaerea.gob.es', 'enaire.es', 'easa.europa.eu', 'eur-lex.europa.eu'];
// Uso civil: el simulador de ALTIUS es para alumnos civiles.
const PROHIBIDO = [/polic[ií]a/i, /guardia civil/i, /militar/i, /\barma(s)?\b/i, /persecuci[oó]n/i, /vigilancia de personas/i];
const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const TELEFONO = /(\+?\d[\d\s.-]{7,}\d)/;

const esNum = (v) => typeof v === 'number' && Number.isFinite(v);
const enRango = (v, a, b) => esNum(v) && v >= a && v <= b;
const texto = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

function textosDe(p) {
  const t = [p.titulo, p.regla, p.habilidad, p.objetivo, p.consejo, p.duracion, ...(p.pasos || []), p.evaluacion?.pista,
    ...Object.values(p.evaluacion?.textos || {}), ...(p.evaluacion?.objetivos || []).map((o) => o.etiqueta),
    ...(p.desglose || []).map((d) => d.texto), ...(p.normativa?.afirmaciones || []).map((a) => a.texto), p.autor?.alias];
  return t.filter((x) => typeof x === 'string');
}

export function validar(p, nombreFichero) {
  const e = [];
  if (p.formato !== 1) e.push('formato debe ser 1');
  if (typeof p.id !== 'string' || !/^comunidad-[a-z0-9-]{3,60}$/.test(p.id)) e.push('id: «comunidad-» y minúsculas, números o guiones');
  if (nombreFichero && p.id && basename(nombreFichero, '.json') !== p.id) e.push('el nombre del fichero debe ser el id');
  if (!texto(p.titulo, 70)) e.push('titulo: obligatorio, máx. 70');
  if (!texto(p.autor?.alias, 40)) e.push('autor.alias: obligatorio, máx. 40');
  if (p.licencia !== 'CC-BY-SA-4.0') e.push('licencia: CC-BY-SA-4.0');
  if (!CURSOS.includes(p.curso)) e.push(`curso: uno de ${CURSOS.join(', ')}`);
  if (!ESCENARIOS.includes(p.escenario)) e.push(`escenario: uno de ${ESCENARIOS.join(', ')}`);
  for (const [k, max] of [['regla', 160], ['habilidad', 200], ['objetivo', 300], ['consejo', 300], ['duracion', 30]]) if (!texto(p[k], max)) e.push(`${k}: obligatorio, máx. ${max}`);
  if (!Array.isArray(p.pasos) || p.pasos.length < 1 || p.pasos.length > 8 || !p.pasos.every((s) => texto(s, 200))) e.push('pasos: de 1 a 8 frases (máx. 200)');
  if (!Number.isInteger(p.limiteS) || p.limiteS < 30 || p.limiteS > 900) e.push('limiteS: entero de 30 a 900');

  const c = p.condiciones || {};
  if (c.viento) {
    const v = c.viento.velocidad;
    if (!Array.isArray(v) || v.length !== 2 || !enRango(v[0], 0, 12) || !enRango(v[1], 0, 12) || v[0] > v[1]) e.push('condiciones.viento.velocidad: [mín, máx] entre 0 y 12 m/s');
    if (c.viento.turbulencia !== undefined && !enRango(c.viento.turbulencia, 0, 1)) e.push('condiciones.viento.turbulencia: de 0 a 1');
  }
  if (c.noche !== undefined && typeof c.noche !== 'boolean') e.push('condiciones.noche: true o false');
  if (c.modo !== undefined && !['P', 'ATTI'].includes(c.modo)) e.push('condiciones.modo: P o ATTI');
  if (c.requiere !== undefined && !(Array.isArray(c.requiere) && c.requiere.every((r) => r === 'termica'))) e.push('condiciones.requiere: ["termica"] o nada');
  if (p.inicio?.rumboDeg !== undefined && !enRango(p.inicio.rumboDeg, 0, 359)) e.push('inicio.rumboDeg: de 0 a 359');
  if (p.inicio?.gimbalDeg !== undefined && !enRango(p.inicio.gimbalDeg, -90, 0)) e.push('inicio.gimbalDeg: de −90 a 0');

  const ev = p.evaluacion;
  const punto = (q) => q && enRango(q.x, -300, 300) && enRango(q.y, -20, 120) && enRango(q.z, -300, 300);
  if (!ev || !['fotos', 'cobertura'].includes(ev.tipo)) e.push('evaluacion.tipo: fotos o cobertura');
  else if (ev.tipo === 'fotos') {
    if (!texto(ev.pista, 120)) e.push('evaluacion.pista: obligatoria, máx. 120');
    const ob = ev.objetivos;
    if (!Array.isArray(ob) || ob.length < 1 || ob.length > 20) e.push('evaluacion.objetivos: de 1 a 20');
    else {
      const ids = new Set();
      ob.forEach((o, i) => {
        const n = `objetivos[${i}]`;
        if (!/^[a-z0-9-]{1,40}$/.test(o.id || '') || ids.has(o.id)) e.push(`${n}.id: único, minúsculas y guiones`);
        ids.add(o.id);
        if (!texto(o.etiqueta, 40)) e.push(`${n}.etiqueta: obligatoria`);
        if (!punto(o.punto)) e.push(`${n}.punto: {x,y,z} en metros dentro de ±300 (y de −20 a 120)`);
        if (!enRango(o.distMin, 0.5, 200) || !enRango(o.distMax, 0.5, 200) || o.distMin >= o.distMax) e.push(`${n}: distMin < distMax, entre 0,5 y 200 m`);
        if (o.inclinacionMaxDeg !== undefined && !enRango(o.inclinacionMaxDeg, -90, 0)) e.push(`${n}.inclinacionMaxDeg: de −90 a 0`);
        if (o.encuadre !== undefined && !enRango(o.encuadre, 0.1, 1)) e.push(`${n}.encuadre: de 0,1 a 1`);
        if ((o.alturaMin !== undefined || o.alturaMax !== undefined) && !(enRango(o.alturaMin ?? 0, -20, 120) && enRango(o.alturaMax ?? 120, -20, 120) && (o.alturaMin ?? 0) < (o.alturaMax ?? 120))) e.push(`${n}: alturaMin < alturaMax`);
        if (o.desdeRumboDeg !== undefined && !enRango(o.desdeRumboDeg, 0, 359)) e.push(`${n}.desdeRumboDeg: de 0 a 359`);
      });
    }
  } else {
    const z = ev.zona;
    if (!z || ![z.x1, z.z1, z.x2, z.z2].every((v) => enRango(v, -300, 300)) || z.x1 >= z.x2 || z.z1 >= z.z2) e.push('evaluacion.zona: x1<x2 y z1<z2, dentro de ±300');
    if (!ev.alturaFoto || !enRango(ev.alturaFoto.min, 1, 120) || !enRango(ev.alturaFoto.max, 1, 120) || ev.alturaFoto.min >= ev.alturaFoto.max) e.push('evaluacion.alturaFoto: {min<max} entre 1 y 120');
    for (const k of ['que', 'sinFotos', 'pocoSolape', 'bien']) if (!texto(ev.textos?.[k], 160)) e.push(`evaluacion.textos.${k}: obligatorio`);
  }

  if (!Array.isArray(p.desglose) || p.desglose.length < 1 || p.desglose.length > 6) e.push('desglose: de 1 a 6 partes');
  else {
    if (!p.desglose.every((d) => /^[a-z]{2,20}$/.test(d.clave || '') && texto(d.texto, 80) && Number.isInteger(d.max) && d.max > 0)) e.push('desglose: {clave, texto, max entero}');
    const suma = p.desglose.reduce((a, d) => a + (d.max || 0), 0);
    if (suma !== 1000) e.push(`desglose: los max deben sumar 1000 (suman ${suma})`);
  }

  for (const a of p.normativa?.afirmaciones || []) {
    let host = '';
    try { host = new URL(a.fuente).host.replace(/^www\./, ''); } catch { /* fuente no válida */ }
    if (!texto(a.texto, 300) || !FUENTES_OFICIALES.some((f) => host === f || host.endsWith('.' + f))) e.push(`normativa: «${(a.texto || '').slice(0, 40)}…» necesita una fuente oficial (${FUENTES_OFICIALES.join(', ')})`);
  }

  for (const t of textosDe(p)) {
    if (EMAIL.test(t)) e.push(`sin correos en los textos: «${t.slice(0, 40)}…»`);
    if (TELEFONO.test(t)) e.push(`sin teléfonos en los textos: «${t.slice(0, 40)}…»`);
    for (const r of PROHIBIDO) if (r.test(t)) e.push(`uso civil: «${t.slice(0, 40)}…» (${r})`);
  }
  return e;
}

const ficheros = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('practicas').filter((f) => f.endsWith('.json')).map((f) => join('practicas', f));
let fallos = 0;
for (const f of ficheros) {
  let p;
  try { p = JSON.parse(readFileSync(f, 'utf8')); } catch (err) { console.log(`✗ ${f}: JSON no válido (${err.message})`); fallos++; continue; }
  const errores = validar(p, f);
  if (errores.length) { fallos++; console.log(`✗ ${f}`); for (const x of errores) console.log(`   - ${x}`); }
  else console.log(`✓ ${f}`);
}
process.exit(fallos ? 1 : 0);
