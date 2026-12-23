---
name: threejs-asset-forge
description: Model distinctive game-ready 3D characters, players, NPCs, mobs, creatures, voxel actors, equipment, tools, props, and animated assets directly in Three.js code. Use for procedural modeling from a concept or reference, anatomy, textures, materials, rigging, animation, or improving an existing asset's appearance. No external model generator or Blender required.
---

# Three.js Asset Forge

Build **authored art**, not placeholders made from generic primitives. Deliver editable Three.js geometry and procedural textures, consistent with the game's visual language. The model must read well from the actual gameplay camera, not only a close-up. Code is the source of truth. GLB is an optional interchange format, not a requirement.

## Route the job

**In the Terravéu repository, read [terraveu.md](references/terraveu.md) first.** It has the art direction, the project rules, the mistakes already paid for and how to call this skill (in Portuguese). It overrides the general guidance below.

Load [art-direction.md](references/art-direction.md) and [geometry-materials.md](references/geometry-materials.md) for every new asset. Then read only the relevant modules:

- Player, humanoid, NPC, clothing, armour, modular equipment, voxel character: [characters.md](references/characters.md).
- Animals, monsters, quadrupeds, insects, flying or unusual mobs: [creatures.md](references/creatures.md).
- Items, materials, handheld tools, props, resources: [items-props.md](references/items-props.md).
- Any movement, skeleton, posing, attachment, animation blend: [rig-animation.md](references/rig-animation.md).
- Every final integration or QA: [integration-qa.md](references/integration-qa.md).
- [Source map](references/sources.md) is optional further study; the skill is self-contained and does not require those repositories installed.

## Workflow

1. Inspect the actual game first: renderer/version, coordinate system, scale, asset factories, camera distance, materials, lighting, animation and entity conventions. Preserve the existing visual pipeline and mechanics. Use a separate preview or branch for new art; never silently alter the renderer, save format or dependency tree.
2. Write a small asset brief: purpose, visual identity, silhouette, proportions, palette, references with permission, parts/materials, named pivots/sockets, scale and orientation, variants, animation list, performance budget, acceptance criteria. Use [asset-spec.md](references/asset-spec.md); validate the JSON with `python scripts/check_spec.py path/to/spec.json`. Defaults may be inferred and labeled; ask only about material art-direction decisions.
3. Establish silhouette before detail: front, side, rear, and three-quarter views at equal scale. Build the large volumes with intent. Add secondary forms only where they explain anatomy, construction, material or role. Model joint geometry and attachment positions before animation. A generated image may inform the concept but must not be the final model.
4. Implement native Three.js factory and preview using the project's installed version, existing renderer and module system. Reuse geometry and texture resources; deterministic seeds and independent rigs. Do not use external model providers, paid APIs, Blender, downloaded finished models or a new engine as shortcuts. No new runtime dependency unless explicitly agreed.
5. Review in neutral lighting and in-game lighting. Inspect front/side/back/3-quarter, target-distance screenshot, deliberate motion extremes and contact points; iterate visible defects. If comparison to reference is poor, fix silhouette/proportions before shaders. If not fixable after focused passes, report the specific limitation rather than burying it beneath detail.
6. Integrate only the approved or verified model; include source, preview evidence, animation states and measured budgets. Mark the implementation 'preview' versus 'ready in game' honestly. Maintain reusable art profiles and named asset IDs; don't overwrite another author's work. Do not publish or change gameplay logic without authorization.

## Output contract

A stable factory such as `createAsset(options)` returns a root `THREE.Group` plus named parts, optional sockets, clips/controller and resource ownership/disposal. Geometry/materials may be shared; mutable pose, animation state and per-entity visuals must be independent. Use the game's conventions if they differ. Separate appearance from simulation and save IDs. For a whole asset family, validate one representative first, then generate consistent variants.

No generic 'AAA' promise. Success means recognizable original design, faithful proportions, clear material identity, usable animations, readable gameplay-scale visuals and measured performance on target hardware. A passing build alone proves none of the art.
