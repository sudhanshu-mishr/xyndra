import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { randomUUID } from 'node:crypto';

const dir=join(homedir(),'.local','share','xyndra');
mkdirSync(dir,{recursive:true,mode:0o700});
chmodSync(dir,0o700);
const path=join(dir,'memory.sqlite');
const db=new DatabaseSync(path);
chmodSync(path,0o600);
db.exec('PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS samples (id TEXT PRIMARY KEY, relationship TEXT NOT NULL, text TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE(relationship,text))');
export function saveSample(relationship,text){
  db.prepare('INSERT OR IGNORE INTO samples VALUES (?,?,?,?)').run(randomUUID(),relationship,text,Date.now());
  return db.prepare('SELECT id,relationship,text,created_at FROM samples WHERE relationship=? AND text=?').get(relationship,text);
}
export function listSamples(relationship){
  return db.prepare('SELECT id,relationship,text,created_at FROM samples WHERE relationship=? ORDER BY created_at DESC LIMIT 100').all(relationship);
}
export function deleteSample(id){
  return db.prepare('DELETE FROM samples WHERE id=?').run(id).changes>0;
}
export function recallSamples(relationship){
  return listSamples(relationship).slice(0,8).map(s=>s.text);
}
