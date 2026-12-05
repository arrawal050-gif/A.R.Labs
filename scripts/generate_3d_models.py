import os
import shutil
import sys
from pathlib import Path

import numpy as np
import trimesh
from PIL import Image
from gradio_client import Client, handle_file

ROOT = Path(r"D:\AR_Labs_Site")
ASSETS_DIR = ROOT / "dist" / "assets"
MODELS_DIR = ROOT / "dist" / "models"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def copy_real_photos():
    copies = [
        (
            Path(r"D:\My Stuff\minor project\hardware_and_firmware\hardware_media\IMG_20261022_204813 (1).jpg"),
            ASSETS_DIR / "sakhi_hardware_real.jpg",
        ),
        (
            Path(r"D:\My Stuff\minor project\presentation_assets\sakhi_prototype_studio.jpg"),
            ASSETS_DIR / "sakhi_prototype_studio.jpg",
        ),
        (
            Path(r"D:\My Stuff\ai\help_desk_eee\static\panos\01_main_entrance_floor1.jpg"),
            ASSETS_DIR / "svvv_campus_real.jpg",
        ),
    ]
    for src, dst in copies:
        if not src.exists():
            raise FileNotFoundError(f"Missing real photo: {src}")
        shutil.copy2(src, dst)
        print(f"[photo] Copied {dst.name} ({dst.stat().st_size} bytes)")


def build_textured_box_mesh(size, image_path, name):
    """Create a box mesh with clean planar UV mapping on +Z/-Z or all faces."""
    box = trimesh.creation.box(extents=size)
    verts = box.vertices
    sx, sy, _ = size
    u = (verts[:, 0] / sx) + 0.5
    v = (verts[:, 1] / sy) + 0.5
    uv = np.column_stack([np.clip(u, 0.0, 1.0), np.clip(v, 0.0, 1.0)])
    img = Image.open(image_path).convert("RGBA")
    mat = trimesh.visual.material.PBRMaterial(
        baseColorTexture=img,
        metallicFactor=0.05,
        roughnessFactor=0.55,
    )
    box.visual = trimesh.visual.TextureVisuals(uv=uv, material=mat)
    return box


def build_ar_book_glb():
    front_img = Path(r"D:\My Stuff\ai\web page\A.R. Publications\static\images\book.jpg")
    back_img = Path(r"D:\My Stuff\ai\web page\A.R. Publications\static\images\book-back.jpg")
    if not front_img.exists() or not back_img.exists():
        raise FileNotFoundError("Missing A.R. Publications book cover textures")

    scene = trimesh.Scene()
    # Dimensions in meters-like units: width=0.15, height=0.22, thickness=0.026
    w, h, pages_t = 0.145, 0.215, 0.020
    cover_t = 0.0025

    # Cream paper block
    pages = trimesh.creation.box(extents=(w - 0.004, h - 0.006, pages_t))
    pages.visual = trimesh.visual.ColorVisuals(pages, face_colors=[243, 239, 234, 255])
    scene.add_geometry(pages, node_name="pages")

    # Dark hardcover spine
    spine = trimesh.creation.box(extents=(0.004, h, pages_t + cover_t * 2))
    spine.apply_translation([-(w / 2.0) + 0.001, 0.0, 0.0])
    spine.visual = trimesh.visual.ColorVisuals(spine, face_colors=[22, 24, 29, 255])
    scene.add_geometry(spine, node_name="spine")

    # Front cover (+Z)
    front = build_textured_box_mesh((w, h, cover_t), front_img, "front_cover")
    front.apply_translation([0.0, 0.0, (pages_t + cover_t) / 2.0])
    scene.add_geometry(front, node_name="front_cover")

    # Back cover (-Z)
    back = build_textured_box_mesh((w, h, cover_t), back_img, "back_cover")
    back.apply_translation([0.0, 0.0, -(pages_t + cover_t) / 2.0])
    scene.add_geometry(back, node_name="back_cover")

    out_path = MODELS_DIR / "ar_book.glb"
    scene.export(out_path)
    print(f"[glb] Built {out_path.name} ({out_path.stat().st_size} bytes)")
    return out_path


def extract_glb_path(result):
    if isinstance(result, str) and result.lower().endswith((".glb", ".gltf")) and os.path.exists(result):
        return result
    if isinstance(result, dict):
        for v in result.values():
            found = extract_glb_path(v)
            if found:
                return found
    if isinstance(result, (list, tuple)):
        for item in result:
            found = extract_glb_path(item)
            if found:
                return found
    return None


def generate_via_hunyuan3d_21(img_path: Path, out_path: Path):
    print(f"[ai-3d] Calling tencent/Hunyuan3D-2.1 for {img_path.name}...")
    client = Client("tencent/Hunyuan3D-2.1", verbose=False)
    for ep in ("/generation_all", "/shape_generation"):
        try:
            res = client.predict(
                image=handle_file(str(img_path)),
                mv_image_front=None,
                mv_image_back=None,
                mv_image_left=None,
                mv_image_right=None,
                steps=25,
                guidance_scale=5.0,
                seed=1234,
                octree_resolution=256,
                check_box_rembg=True,
                num_chunks=8000,
                randomize_seed=True,
                api_name=ep,
            )
            glb = extract_glb_path(res)
            if glb:
                shutil.copy2(glb, out_path)
                print(f"[ai-3d] Saved {out_path.name} via Hunyuan3D-2.1 ({ep}, {out_path.stat().st_size} bytes)")
                return True
        except Exception as ex:
            print(f"[warn] Hunyuan3D-2.1 {ep} failed: {ex}")
    return False


def generate_via_triposg(img_path: Path, out_path: Path):
    print(f"[ai-3d] Calling VAST-AI/TripoSG for {img_path.name}...")
    client = Client("VAST-AI/TripoSG", verbose=False)
    client.predict(api_name="/start_session")
    seg = client.predict(image=handle_file(str(img_path)), api_name="/run_segmentation")
    seg_path = seg if isinstance(seg, str) else (seg.get("path") if isinstance(seg, dict) else str(img_path))
    mesh_glb = client.predict(
        image=handle_file(seg_path),
        seed=0,
        num_inference_steps=30,
        guidance_scale=7.0,
        simplify=True,
        target_face_num=60000,
        api_name="/image_to_3d",
    )
    mesh_path = extract_glb_path(mesh_glb)
    if not mesh_path:
        return False
    try:
        tex_glb = client.predict(
            image=handle_file(seg_path),
            mesh_path=handle_file(mesh_path),
            seed=0,
            api_name="/run_texture",
        )
        final_glb = extract_glb_path(tex_glb) or mesh_path
    except Exception:
        final_glb = mesh_path
    shutil.copy2(final_glb, out_path)
    print(f"[ai-3d] Saved {out_path.name} via TripoSG ({out_path.stat().st_size} bytes)")
    return True


def generate_via_instantmesh(img_path: Path, out_path: Path):
    print(f"[ai-3d] Calling TencentARC/InstantMesh for {img_path.name}...")
    client = Client("TencentARC/InstantMesh", verbose=False)
    proc = client.predict(input_image=handle_file(str(img_path)), do_remove_background=True, api_name="/preprocess")
    proc_path = proc if isinstance(proc, str) else (proc.get("path") if isinstance(proc, dict) else str(img_path))
    client.predict(input_image=handle_file(proc_path), sample_steps=50, sample_seed=42, api_name="/generate_mvs")
    res = client.predict(api_name="/make3d")
    glb = extract_glb_path(res)
    if glb:
        shutil.copy2(glb, out_path)
        print(f"[ai-3d] Saved {out_path.name} via InstantMesh ({out_path.stat().st_size} bytes)")
        return True
    return False


def validate_glb(path: Path):
    with open(path, "rb") as f:
        magic = f.read(4)
    if magic != b"glTF":
        raise ValueError(f"{path.name} does not have glTF binary magic header")
    loaded = trimesh.load(path, force="scene")
    if isinstance(loaded, trimesh.Scene):
        geom_count = len(loaded.geometry)
        verts = sum(len(g.vertices) for g in loaded.geometry.values() if hasattr(g, "vertices"))
    else:
        geom_count = 1
        verts = len(loaded.vertices)
    if verts < 8:
        raise ValueError(f"{path.name} has too few vertices ({verts})")
    print(f"[validate] {path.name}: OK ({geom_count} meshes, {verts} vertices)")


def main():
    copy_real_photos()
    book_glb = build_ar_book_glb()
    validate_glb(book_glb)

    ai_jobs = [
        (ASSETS_DIR / "ar_monogram.jpg", MODELS_DIR / "ar_monogram.glb"),
        (Path(r"D:\My Stuff\minor project\presentation_assets\sakhi_toy_nobg.png"), MODELS_DIR / "sakhi_companion.glb"),
        (ASSETS_DIR / "naag_chip.jpg", MODELS_DIR / "naag_chip.glb"),
    ]

    for src_img, out_glb in ai_jobs:
        if not src_img.exists():
            raise FileNotFoundError(f"Missing AI 3D input image: {src_img}")
        ok = False
        for fn in (generate_via_hunyuan3d_21, generate_via_triposg, generate_via_instantmesh):
            try:
                if fn(src_img, out_glb):
                    ok = True
                    break
            except Exception as ex:
                print(f"[warn] {fn.__name__} failed for {src_img.name}: {ex}")
        if not ok:
            print(f"[ERROR] All AI Image-to-3D providers failed for {src_img.name}")
            sys.exit(1)
        validate_glb(out_glb)

    print("ALL 4 .glb MODELS GENERATED & VALIDATED!")


if __name__ == "__main__":
    main()
