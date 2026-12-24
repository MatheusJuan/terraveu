# Native geometry, voxel art, procedural materials

## Choose technique by shape, not convenience

| Shape | Good native Three.js approach |
|---|---|
| Blocky body, voxel object | Union/exposed faces, merged cuboid faces or controlled beveled boxes; intentional silhouette steps; consistent texel scale. |
| Tapered limb, horn, handle, torso | Custom profile sweep/loft BufferGeometry: rings with varying radius, ellipse, offset, twist and oriented frames. Cap rationally. |
| Symmetric organic form | Lathe or custom indexed cross-sections; use correct normal boundaries and smooth areas. |
| Detailed hard-surface shape | Shape/ExtrudeGeometry with holes, controlled bevels, modular panels with believable thickness. |
| Flowing appendage | Curve-driven sweep with stable frames, named bend joints or skin. |
| Fused organic shapes | Signed distance field only where needed; mesh union with resolution chosen by actual silhouette, offline or worker if heavy. |
| Repeated decorations | Instanced geometry or merge by material; avoid hidden faces and repeated unique materials. |

Avoid using hundreds of individual cubes for a dense voxel model. Build face meshes from occupied grid cells, skipping interior faces; merge adjacent coplanar faces where UVs/material permit. Separate moving parts before merging so pivots still work. Chunk and cache immutable geometry; never merge all entities into one object if each must animate. If beveling voxel edges, constrain it to an art profile; excessive rounding destroys voxel identity.

For a custom sweep: create cross-section vertices per ring, connect rings with correctly wound triangles, choose seam and cap normals deliberately, assign UV by circumference and traveled length, compute normals and bounding box, inspect wireframe. Keep topology density near visibly curved regions, fewer rings on flat sections. Don't use negative scaling as a substitute for correct mirrored winding and rig joint orientation.

## Materials that look like material

Prefer project-native shading. Decide whether stylized flat shading, painted shading or PBR fits. Material separation is a lighting/roughness/value distinction, not just RGB. Examples: rough wood has longitudinal grain, fabric has broad folds and soft highlights, organic skin/fur uses broad pattern masses, stone has coherent cracks and edge wear, metal can have edge highlights and relatively restrained specular highlights. For fantasy material use localized emissive marks with plausible placement, never whole objects glowing by default.

Use deterministic CanvasTexture or DataTexture generators. Use color texture in sRGB where renderer expects it, non-color data (height/normal/roughness) in linear/no color space per installed Three.js API. Do not apply gamma twice. For voxel pixel art consider nearest filtering for close views, mipmaps/anisotropy for distance if it avoids shimmer, and atlas padding at UV seams; do not force one global filter on an existing project.

Build texture layers:
- base color per material and broad variation; shaded edges or AO only where appropriate (avoid baking directional shadows that fight dynamic sun);
- material-shaped marks like knots, seams, facets and grain, not uniform noise;
- controlled wear at plausible contact edges;
- if game uses it, height field → normal map by finite differences and correct tangent handedness. Clamp amplitude, inspect with side light. Normal/bump affects shading, not silhouette; use true geometry for profile relief.
- choose roughness/metalness per region and reuse material atlas. Don't change terrain shaders to support a character.

## Readability/performance

Choose budgets from on-screen size and population. Starter hypothesis only: voxel mob 100–1,500 triangles, stylized moving mob 1,000–5,000, hero 3,000–15,000; texture atlas 128–512 for stylized crowds and more only when close-ups justify it. Count actual geometry, materials, draw calls, deformation cost and texture memory. Never promise these budgets suit every game. Prototype one, benchmark many. LOD should remove micro-detail before changing distinctive silhouette. Use immutable caches keyed by asset/profile/seed/LOD and dispose only owned resources.
