# Rig, posing and animation

## Contract

Use existing runtime coordinate convention and scale. If none, specify Y-up, origin at ground/root, explicit facing; do not assume asset +Z and game +Z agree. Body graph should have stable unique names and parent-local transforms. Joint pivots represent anatomy, not center of visible mesh. Named sockets ride the appropriate joint. Keep root position/yaw/game simulation separate from local model posing. Use neutral bind pose distinct from stylized idle.

Recommended humanoid skeleton (extend if needed): root, pelvis, spine, chest, neck, head, clavicle_l/r, upper_arm_l/r, forearm_l/r, hand_l/r, thigh_l/r, shin_l/r, foot_l/r. For rigid voxel use Object3D parent transforms. If using SkinnedMesh, indexed skinIndex/skinWeight attributes must match skeleton length, nonnegative weights sum to 1, bind in correct local coordinate frame and calculate bone inverses. Do not copy a Skeleton between independent instances. For cloned skinned assets use the installed-version-appropriate independent skeleton clone method (e.g. SkeletonUtils.clone where available). Check exact API in official docs and installed project.

## Construct clips or procedural controller

- Time in seconds; use measured delta, clamp large background/resume jumps if runtime requires. Never animate per frame with a fixed amount. Seed random variation; store phase per entity.
- Give each clip a named semantic role, duration, loop/one-shot behavior, and entry/exit/contact event(s). Begin with idle, walk, run, jump, fall, land, interact/harvest, get-hit/death only when needed. Additional actions based on game.
- Author idle as small breathing/weight shift, not full-body oscillation. Gait: feet land, carry weight, lift; use opposite arm/leg timing for a humanoid. Match stride/repeat speed to displacement; fix visible slide. Use planted-foot constraints where terrain changes.
- Use stable position/quaternion tracks, shortest-arc rotation, continuity on loop seam, blend transitions and avoid competing writes to the same transform. For keyed rigs use AnimationMixer/AnimationClip on the actual hierarchy; for procedural rig use well-defined exclusive states with additive upper-body layers only on intended joints. Never let an upper-body gesture reset leg motion. Reset omitted joints cleanly; transitions cannot leave a prior tail or wrist pose stuck.
- Grounding: inspect limb endpoint under extreme angles; if two-bone IK used, solve within triangle inequality and clamp reach, choose bend plane and smooth target; no zero-length bones. Root motion only if the game's locomotion uses it, otherwise in-place clips with measured offsets.
- Secondary motion: delayed spring-like response on hair, tail, pack and fabric, bounded; avoid physical-looking lag that clips body. Reduce secondary motion in low detail.

## Evidence

Preview rest pose, idle, left/right foot contacts, stride extremes, jump/land and action contact/recovery. Test one-shot ends and interruption into idle/run. Check mesh/body intersections, hands/socket, feet vs terrain, bone weights, joint axes, pose after repeated loops, path over frame rates (30/60/144), independent animation of multiple instances. No claim that clips are complete if only bind pose is shown. For model family test extreme body proportions. If using GLB optionally export/reimport and compare AABB, skeleton names, materials, clip names/durations and visible poses; code remains source.
