/**
 * Kitchen folder ke andar kitchen.glb (ya diye gaye path) me kitne objects (nodes, meshes) hain - ye script batata hai.
 * Usage: node count-glb-objects.js [path-to-file.glb]
 * Example: node count-glb-objects.js kitchen.glb
 *          node count-glb-objects.js ../assets/kitchen.glb
 */

const fs = require('fs');
const path = require('path');

const filePath = process.argv[2] || path.join(__dirname, 'kitchen.glb');

if (!fs.existsSync(filePath)) {
  console.log('File nahi mili:', filePath);
  console.log('Usage: node count-glb-objects.js [path-to-kitchen.glb]');
  process.exit(1);
}

const buffer = fs.readFileSync(filePath);
const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);

// GLB header: magic(4), version(4), length(4)
const magic = new TextDecoder().decode(new Uint8Array(buffer.slice(0, 4)));
if (magic !== 'glTF') {
  console.log('Invalid GLB: magic not glTF');
  process.exit(1);
}
const version = view.getUint32(4, true);
const totalLength = view.getUint32(8, true);

// First chunk = JSON
const chunk0Length = view.getUint32(12, true);
const chunk0Type = view.getUint32(16, true);
const JSON_CHUNK = 0x4E4F534A;
if (chunk0Type !== JSON_CHUNK) {
  console.log('Expected JSON chunk first');
  process.exit(1);
}
const jsonBytes = new Uint8Array(buffer.buffer, buffer.byteOffset + 20, chunk0Length);
const jsonStr = new TextDecoder().decode(jsonBytes);
let json;
try {
  json = JSON.parse(jsonStr);
} catch (e) {
  console.log('JSON parse error:', e.message);
  process.exit(1);
}

const nodes = json.nodes || [];
const meshes = json.meshes || [];
const scenes = json.scenes || [];
const accessors = json.accessors || [];
const materials = json.materials || [];

console.log('File:', filePath);
console.log('---');
console.log('Nodes:    ', nodes.length);
console.log('Meshes:   ', meshes.length);
console.log('Scenes:   ', scenes.length);
console.log('Accessors:', accessors.length);
console.log('Materials:', materials.length);
console.log('---');
console.log('Objects (nodes) count:', nodes.length);
console.log('Meshes count:        ', meshes.length);

// Mesh names (meshes have "name", primitives don't usually)
function getAllNames() {
  const names = [];
  (json.meshes || []).forEach((m, i) => {
    const n = m.name || `mesh_${i}`;
    names.push({ type: 'mesh', index: i, name: n });
  });
  (json.nodes || []).forEach((n, i) => {
    const name = n.name || `node_${i}`;
    names.push({ type: 'node', index: i, name: name });
  });
  return names;
}

const all = getAllNames();
const keywords = ['counter_top', 'counter top', 'table upper surface', 'table_upper_surface', 'counter', 'table', 'upper', 'surface', 'countertop', 'counter-top'];
const lower = (s) => (s || '').toLowerCase().replace(/[\s_-]+/g, ' ');

const matching = all.filter(({ name }) => {
  const l = lower(name);
  return keywords.some(k => l.includes(lower(k)));
});

console.log('\n--- Names matching counter_top / table upper surface type ---');
if (matching.length === 0) {
  console.log('Koi bhi mesh/node name "counter_top" ya "table upper surface" jaisa NAHI mila.');
  console.log('\nSaare mesh names:', (json.meshes || []).map((m, i) => m.name || `mesh_${i}`).join(', '));
  console.log('Saare node names:', (json.nodes || []).map((n, i) => n.name || `node_${i}`).join(', '));
} else {
  matching.forEach(({ type, index, name }) => console.log(`  [${type}] ${name}`));
}
