# 3D Models Directory

Place your 3D model files here (`.glb`, `.gltf`, or `.obj` format).

## How to Use:

1. **Place your 3D file** in this `public/models/` folder
   - Example: `public/models/my-robot.glb`

2. **Update the path** in `src/pages/IdeaProposed.tsx`:
   ```typescript
   const CUSTOM_MODEL_PATH = "/models/my-robot.glb"; // Change this line
   ```

3. **Enable custom model** by toggling "Use Custom 3D File" in the controls panel

## Supported Formats:
- `.glb` (recommended - binary format, includes textures)
- `.gltf` (text-based, may require separate texture files)
- `.obj` (basic geometry, may need adjustments)

## Tips:
- GLB format is recommended for best compatibility
- Keep file sizes reasonable (< 50MB for good performance)
- Use the scale control in the viewer to adjust model size if needed

