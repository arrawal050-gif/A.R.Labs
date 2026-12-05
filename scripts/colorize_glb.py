from pathlib import Path
import numpy as np
import trimesh
from PIL import Image

ROOT = Path(r"D:\AR_Labs_Site")
MODELS_DIR = ROOT / "dist" / "models"
ASSETS_DIR = ROOT / "dist" / "assets"


def colorize_mesh_from_image(glb_path: Path, img_path: Path, metallic: float, roughness: float, swap_xy: bool = False):
    scene = trimesh.load(glb_path, force="scene")
    img = np.array(Image.open(img_path).convert("RGBA"))
    H, W, _ = img.shape

    for name, geom in list(scene.geometry.items()):
        if not hasattr(geom, "vertices") or len(geom.vertices) == 0:
            continue
        v = geom.vertices.copy()
        # Hunyuan3D-2.1 outputs Y-up or Z-up; inspect bounding box
        mins = v.min(axis=0)
        maxs = v.max(axis=0)
        spans = np.maximum(maxs - mins, 1e-6)

        # Normalize X, Y to [0, 1] for front-facing projection
        # Check which axis has smallest span (depth) vs width/height
        u = (v[:, 0] - mins[0]) / spans[0]
        # Flip Y so top of mesh maps to row 0 of image
        y_norm = (v[:, 1] - mins[1]) / spans[1]
        if swap_xy:
            u, y_norm = y_norm, u

        # Slight padding so edge vertices sample inside the object rather than background
        u = np.clip(0.06 + u * 0.88, 0.0, 1.0)
        v_coord = np.clip(1.0 - (0.06 + y_norm * 0.88), 0.0, 1.0)

        px = np.clip((u * (W - 1)).astype(int), 0, W - 1)
        py = np.clip((v_coord * (H - 1)).astype(int), 0, H - 1)
        rgba = img[py, px].copy()
        rgba[:, 3] = 255

        # Assign per-vertex colors + PBR material
        geom.visual = trimesh.visual.ColorVisuals(mesh=geom, vertex_colors=rgba)
        geom.visual.material = trimesh.visual.material.PBRMaterial(
            baseColorFactor=[255, 255, 255, 255],
            metallicFactor=metallic,
            roughnessFactor=roughness,
        )

    scene.export(glb_path)
    print(f"[colorize] Updated {glb_path.name} ({glb_path.stat().st_size} bytes)")


def main():
    colorize_mesh_from_image(
        MODELS_DIR / "ar_monogram.glb",
        ASSETS_DIR / "ar_monogram.jpg",
        metallic=0.45,
        roughness=0.32,
    )
    colorize_mesh_from_image(
        MODELS_DIR / "sakhi_companion.glb",
        Path(r"D:\My Stuff\minor project\presentation_assets\sakhi_toy_nobg.png"),
        metallic=0.05,
        roughness=0.45,
    )
    colorize_mesh_from_image(
        MODELS_DIR / "naag_chip.glb",
        ASSETS_DIR / "naag_chip.jpg",
        metallic=0.35,
        roughness=0.35,
    )
    print("All 3 AI .glb meshes colorized with real PBR vertex colors!")


if __name__ == "__main__":
    main()
