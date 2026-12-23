# Curated research and provenance (2026-12-22)

This skill is an independently written synthesis of general procedural modeling practices and the research below. It does not include third-party source code, models or textures, invoke their scripts, or require installing them. It is intended to help Claude build its own native Three.js factories. If later copying dependencies/code/models, verify exact version, licensing and notices before commercial distribution; public GitHub is not equivalent to permission to copy.

- https://github.com/img2threejs/img2threejs — Apache-2.0 reported in SKILL.md. Reference-led procedural modeling and staged visual inspection; select explicitly procedural route, not its newer textured external-provider route.
- https://github.com/duosheng/threejs-to-3d-model — procedural rigged creatures with named bones and motion; optional external-format export pipeline not needed for native Three.js game. License must be checked before copying.
- https://github.com/hirodefi/lowpolyrealrigs — character skill (MIT stated in its SKILL.md), anatomy, layered garments, material regions, rig validation and contact sheets. Study underlying ideas; do not copy demos or photos.
- https://github.com/majidmanzarpour/threejs-procedural-animals — MIT; many body plans, procedural shape, seeded coats and motion, quality tiers. Authoring guide: https://github.com/majidmanzarpour/threejs-procedural-animals/blob/main/docs/AUTHORING.md. For ideas and engineering study, not a mandatory runtime library.
- https://github.com/pariharshyamu/anima — MIT; procedural humanoid rig and blended locomotion. Use ideas for animation and body variants as relevant.
- https://github.com/giaBaoJS/procedural-3d-characters — README reports MIT; example hierarchical character rigs and clips made in code, with frame preview tooling. Reference only.
- https://github.com/majidmanzarpour/threejs-game-skills — game-specific Three.js design, runtime preview/QA, performance. Avoid unrelated feature and renderer migrations.
- https://github.com/scizard-studio/voxel-actors — exploratory voxel body presets, equipment, facial options, renderer; no confirmed open-source license on repo overview; reference ideas only, no copying.
- https://threejs.org/docs/ — official API source. Check current project Three revision and matching docs for BufferGeometry, MeshStandardMaterial, Skeleton, SkinnedMesh, AnimationMixer, GLTFExporter, InstancedMesh, color management and disposal. Actual project setup is authoritative.

Excluded on purpose: Meshy, Tripo, hosted image-to-mesh, paid/generation API skills, Blender-first modeling, Blockbench-first flows or WebGPU-only engine swaps. They are different workflows from the user-requested native procedural Three.js.
