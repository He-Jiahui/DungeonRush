import { installContent } from '../src/content';
import { contentManifest } from '../src/i18n/content';
import { en } from '../src/i18n/locales/en';
import { LOCALES,catalogs } from '../src/i18n';
import { pending } from '../src/i18n/pending';
import { auditCatalog } from '../src/i18n/audit';
installContent(); const manifest=contentManifest();
for(const l of LOCALES){
  const c=l.id==='en'?{ui:en,content:Object.fromEntries(manifest.map(e=>[e.key,e.english]))}:catalogs[l.id]!;
  const gaps=pending[l.id]??{}; const errors=auditCatalog(l.status,c,gaps,manifest);
  console.log(`${l.id} (${l.status}): UI ${Object.keys(c.ui).length}/${Object.keys(en).length}; content ${Object.keys(c.content).length}/${manifest.length}; pending ${Object.keys(gaps).length}; issues ${errors.length}`);
  for(const e of errors)console.log(e);
}
