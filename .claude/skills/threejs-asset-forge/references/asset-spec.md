# Small JSON contract for an asset brief

Use a concise JSON file alongside each asset or asset family. The validator is optional when the project uses an equivalent schema, but the same semantic information is essential. The code below is data, not an instruction to install anything.

Required fields: id (stable lowercase ID), kind (character, creature, item, prop, equipment), style (meaningful profile), unit (game unit), bounds (positive expected x/y/z extents), facing (+X/-X/+Z/-Z), origin (ground, center, grip or custom), parts (named parent tree, root parts may use null; positive size, local position, material role), sockets (named parent and local offset), clips (name/duration/loop; empty for static), budget (target triangles and draw calls), acceptance (observable outcomes).

Example manifest for a stylized explorer, abbreviated: 
```json
{
  "id": "explorer-01", "kind": "character", "style": "angular voxel adventure; earth-tone fabric and warm leather",
  "unit": "block", "bounds": [0.8,1.8,0.55], "facing": "+Z", "origin": "ground",
  "parts": [
    {"id":"torso","parent":null,"size":[0.65,0.52,0.38],"position":[0,1.12,0],"material":"fabric"},
    {"id":"head","parent":"torso","size":[0.42,0.43,0.42],"position":[0,0.53,0],"material":"skin"},
    {"id":"hand-r","parent":"torso","size":[0.13,0.17,0.13],"position":[0.41,-0.38,0.02],"material":"glove"}
  ],
  "sockets":[{"id":"grip-r","parent":"hand-r","position":[0,-0.03,0.04]}],
  "clips":[{"name":"idle","duration":2.4,"loop":true},{"name":"walk","duration":0.9,"loop":true}],
  "budget":{"triangles":1800,"drawCalls":8},
  "acceptance":["Readable from gameplay camera","Grip follows wrist throughout walk"]
}
```
Parts are a planning summary, not a substitute for the complete factory. Fill in all necessary real parts for a production asset. Add optional dimensions, palette, material spec, reference paths and estimated confidence, detailed bone axes, variants, motion events, LOD and performance population. No personal data or unnecessary paths in public handoff. 
