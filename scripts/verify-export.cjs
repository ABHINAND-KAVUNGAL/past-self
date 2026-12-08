const fs = require('node:fs');
const crypto = require('node:crypto');
try {
  const archive = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  if (archive.format !== 'past-self-decisions-v1' || !Array.isArray(archive.decisions)) throw new Error('Unsupported archive');
  let failures = 0;
  for (const entry of archive.decisions) {
    const {stored,payload} = entry.integrity;
    if (!stored || !stored.startsWith('sha256:v3:')) { console.log(entry.decision.id, 'UNVERIFIED'); continue; }
    const computed = payload && 'sha256:v3:' + crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    const ok = computed === stored && payload.id === entry.decision.id && stored === entry.decision.immutableHash;
    console.log(entry.decision.id, ok ? 'SNAPSHOT MATCH' : 'MISMATCH');
    if (!ok) failures++;
  }
  process.exitCode = failures ? 1 : 0;
} catch (e) { console.error(e.message); process.exitCode = 2; }
