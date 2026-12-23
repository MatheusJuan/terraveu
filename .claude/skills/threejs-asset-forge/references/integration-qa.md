# Integration, verification, optimization

## Respect the project

Read the existing model/entity creation, update, collision, materials, lighting and serialization. Keep Three.js version, renderer, custom shaders, tone mapping, shadow pipeline, input and multiplayer untouched unless explicitly requested. Avoid a new bundler for projects that embed a single HTML. Do not insert external CDN dependencies into offline games. Use project asset paths/IDs, source modules, flags and existing build scripts. If a new art factory needs a render pass/material adapter, isolate it; compare previous unchanged terrain/world and test both old/new asset. Never silently change simulation or collision because a skin looks different.

Suggested original interface (adapt to host):
- factory(input profile/seed/detail) -> { root, parts, sockets, animations or updatePose, dispose }
- root local coordinates; transform from entity renderer, not input/gameplay code.
- resource ownership explicit: geometry/material/texture shared by cache, per-instance mutable state separated; reference-count or release owned resources only after use.
- if art and logic split client/server or worker, pass only identity/state/seed, never Three.js object into physics/network/save.

For Terravéu specifically if working in its current repo: inspect the current source, not stale assumptions. The existing world has a custom WebGL renderer and procedural block relief; new assets must preserve that look, original single-file web build, desktop build, saved worlds and mechanics. Keep art changes separate from desktop packaging. Reuse game block/material profiles for tools and voxel creatures where compatible, test current first-person view and any third-person/multiplayer contexts that actually exist. Never change terrain rendering merely to make a preview prettier.

## Validation matrix (pick applicable cases)

| Gate | Evidence |
|---|---|
| Design | Named style profile; silhouette comparison or reference sheet, measured proportions; original details and palette. |
| Shape | Front, side, back, 3/4, wireframe for custom geometry; no inverted normals, gaps, floating parts, zero-area triangles; intended symmetry/asymmetry documented. |
| Material | Neutral and real game light; skin/wood/fabric/stone distinct; pixel or normal map at distance, no UV bleed or excessive noise, no unsupported shader. |
| Pose | Ground/hand/socket checks; snapshots of key poses, loops and transitions; no unexpected intersections/teleport; independent animation of two instances. |
| Integration | Actual game asset at intended spawn/held position, camera, scale and day/night; old mechanics and saved state unaffected; web/desktop packaging if applicable. |
| Budget | Compare renderer draw calls, triangles, frame p50/p95, CPU/GPU memory estimate before/after under representative crowd count & same seed/camera/settings. |
| Release | Clear source and permissions, asset IDs/versions, known limitations; no external provider, credentials, hidden downloads or license-uncertain content introduced. |

Measure at least one representative scene and a realistic many-entity case; warm up first and sample enough frames to detect stutters. Average FPS alone hides spikes. Inspect shader compilation errors, texture dimensions, finite transforms and bounds, mesh counts, disposal. Repeated create/dispose should not steadily grow resources. Cache static geometry, merge by material/pivot, atlas textures; use instancing for static/identical moving groups if supported; LOD/hysteresis by distance and projected size, animation update throttling for distant entities while preserving time. Avoid per-frame allocations and repeated geometry rebuilds. Do not optimize blindly: prove which cost dominates.

## Review and handoff

A short evidence report should list what changed, source paths, visual comparisons, animations, triangle/draw call values, performance measurement context, tests, license provenance and unresolved defects. Keep one clear acceptance checkbox per criterion. If screenshots but no game run, call it preview only. If user requested to approve visuals before integration, show the preview without merging. If visual quality fails, revisit the largest visible issue rather than endlessly rerunning tests; deliver honest next steps instead of fake success. 
