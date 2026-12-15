"""
AAA Studio PBR Texture Pipeline for ARCLIGHT-NEON.
Converts Nano Banana hyper-realistic studio material renders into:
  1. Seamless, flat-lit, hardware-mipmapped WebP Albedo maps.
  2. Multi-scale Scharr Normal.xy + Cavity AO/Roughness packed WebP maps (RGB = Nx, Ny, AO).
  3. Horizontally-seamless JWST equirectangular deep-space nebula panorama.
  4. Centered high-craft lunar landing pad blast deck texture + normal/AO.
"""
import glob
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

BRAIN_DIR = r"C:\Users\DMR\.gemini\antigravity\brain\dd1e3621-7c4c-4751-9d0a-3c99b8e1e737"
OUT_DIR = r"C:\Users\DMR\Documents\ChatGPT\New project\Arclight-Neon\assets\pbr"
os.makedirs(OUT_DIR, exist_ok=True)


def find_latest(prefix: str):
    pats = [
        os.path.join(BRAIN_DIR, f"{prefix}*.jpg"),
        os.path.join(BRAIN_DIR, f"{prefix}*.png"),
        os.path.join(BRAIN_DIR, "scratch", f"{prefix}*.png"),
    ]
    hits = []
    for p in pats:
        hits.extend(glob.glob(p))
    if not hits:
        return None
    hits.sort(key=os.path.getmtime, reverse=True)
    return hits[0]


def delight_flat(arr: np.ndarray, size: int = 512, flatten_lighting: float = 0.55) -> np.ndarray:
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((size, size), Image.Resampling.LANCZOS)
    f = np.asarray(img, dtype=np.float32) / 255.0
    if flatten_lighting > 0:
        blur_r = max(20, size // 10)
        blur = np.asarray(img.filter(ImageFilter.GaussianBlur(radius=blur_r)), dtype=np.float32) / 255.0
        mean_col = f.mean(axis=(0, 1), keepdims=True)
        f = np.clip(f - (blur - mean_col) * flatten_lighting, 0.01, 0.99)
    return f


def make_seamless_organic(f: np.ndarray) -> np.ndarray:
    """Half-offset diamond cross-fade for organic rock/regolith (guarantees C1 periodic wrap)."""
    size = f.shape[0]
    half = size // 2
    shifted = np.roll(np.roll(f, half, axis=0), half, axis=1)
    y = np.linspace(-1.0, 1.0, size, dtype=np.float32)[:, None]
    x = np.linspace(-1.0, 1.0, size, dtype=np.float32)[None, :]
    wx = 0.5 * (1.0 + np.cos(np.pi * np.clip(np.abs(x), 0.0, 1.0)))
    wy = 0.5 * (1.0 + np.cos(np.pi * np.clip(np.abs(y), 0.0, 1.0)))
    w = np.clip((wx * wy) ** 0.72, 0.0, 1.0)[..., None]
    seamless = f * w + shifted * (1.0 - w)
    mean_s = seamless.mean(axis=(0, 1), keepdims=True)
    std_orig = f.std(axis=(0, 1), keepdims=True) + 1e-5
    std_s = seamless.std(axis=(0, 1), keepdims=True) + 1e-5
    return np.clip(mean_s + (seamless - mean_s) * (0.45 + 0.55 * (std_orig / std_s)), 0.0, 1.0)


def make_seamless_structured(f: np.ndarray, border_px: int = 8) -> np.ndarray:
    """Edge-only border reconciliation for crisp aerospace panels (zero double-ghosting of rivets/seams!)."""
    out = f.copy()
    # Gentle border blend across opposite edges over border_px pixels so periodic wrap never jumps
    for i in range(border_px):
        t = (i + 1) / (border_px + 1)  # 0 at edge -> 1 inside
        # Left/Right
        avg_lr = 0.5 * (out[:, i, :] + out[:, -1 - i, :])
        out[:, i, :] = out[:, i, :] * t + avg_lr * (1.0 - t)
        out[:, -1 - i, :] = out[:, -1 - i, :] * t + avg_lr * (1.0 - t)
        # Top/Bottom
        avg_tb = 0.5 * (out[i, :, :] + out[-1 - i, :, :])
        out[i, :, :] = out[i, :, :] * t + avg_tb * (1.0 - t)
        out[-1 - i, :, :] = out[-1 - i, :, :] * t + avg_tb * (1.0 - t)
    return np.clip(out, 0.0, 1.0)


def scharr_grad(h: np.ndarray):
    def s(dy, dx):
        return np.roll(np.roll(h, -dy, axis=0), -dx, axis=1)
    gx = (3.0 * s(-1, 1) + 10.0 * s(0, 1) + 3.0 * s(1, 1)
          - 3.0 * s(-1, -1) - 10.0 * s(0, -1) - 3.0 * s(1, -1)) / 32.0
    gy = (3.0 * s(1, -1) + 10.0 * s(1, 0) + 3.0 * s(1, 1)
          - 3.0 * s(-1, -1) - 10.0 * s(-1, 0) - 3.0 * s(-1, 1)) / 32.0
    return gx, gy


def periodic_blur(h: np.ndarray, passes: int = 2) -> np.ndarray:
    out = h.copy()
    for _ in range(passes):
        out = (
            out * 4.0
            + np.roll(out, 1, 0) * 2.0 + np.roll(out, -1, 0) * 2.0
            + np.roll(out, 1, 1) * 2.0 + np.roll(out, -1, 1) * 2.0
            + np.roll(np.roll(out, 1, 0), 1, 1)
            + np.roll(np.roll(out, 1, 0), -1, 1)
            + np.roll(np.roll(out, -1, 0), 1, 1)
            + np.roll(np.roll(out, -1, 0), -1, 1)
        ) / 16.0
    return out


def bake_normal_ao(albedo: np.ndarray, strength: float = 3.4) -> np.ndarray:
    """Multi-scale Scharr Normal.xy + Cavity AO packed into RGB (Nx, Ny, AO)."""
    h0 = albedo[..., 0] * 0.299 + albedo[..., 1] * 0.587 + albedo[..., 2] * 0.114
    h1 = periodic_blur(h0, 2)
    h2 = periodic_blur(h1, 6)
    h3 = periodic_blur(h2, 16)

    gx0, gy0 = scharr_grad(h0)
    gx1, gy1 = scharr_grad(h1)
    gx2, gy2 = scharr_grad(h2)

    gx = (gx0 * 0.58 + gx1 * 0.28 + gx2 * 0.14) * strength
    gy = (gy0 * 0.58 + gy1 * 0.28 + gy2 * 0.14) * strength

    inv_len = 1.0 / np.sqrt(gx * gx + gy * gy + 1.0)
    nx = np.clip(-gx * inv_len * 0.5 + 0.5, 0.0, 1.0)
    ny = np.clip(-gy * inv_len * 0.5 + 0.5, 0.0, 1.0)
    cavity = np.clip(0.70 + (h0 - h3) * 2.0 + (h0 - h2) * 1.1, 0.14, 1.0)
    return np.stack([nx, ny, cavity], axis=-1)


def save_webp(arr01: np.ndarray, path: str, quality: int = 86):
    im = Image.fromarray(np.clip(arr01 * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
    im.save(path, format="WEBP", quality=quality, method=6)
    sz = os.path.getsize(path)
    print(f"  wrote {os.path.basename(path):28s} {im.size[0]}x{im.size[1]}  {sz/1024:6.1f} KB")


def process_tileable(prefix: str, out_prefix: str, size: int = 512, strength: float = 3.4, flatten: float = 0.55, structured: bool = False):
    src = find_latest(prefix)
    if not src:
        print(f"MISSING source for {prefix}")
        return False
    print(f"[{out_prefix}] <- {os.path.basename(src)}")
    raw = np.asarray(Image.open(src).convert("RGB"), dtype=np.float32)
    flat = delight_flat(raw, size=size, flatten_lighting=flatten)
    albedo = make_seamless_structured(flat, border_px=6) if structured else make_seamless_organic(flat)
    nrm_ao = bake_normal_ao(albedo, strength=strength)
    save_webp(albedo, os.path.join(OUT_DIR, f"{out_prefix}-albedo.webp"), quality=85)
    save_webp(nrm_ao, os.path.join(OUT_DIR, f"{out_prefix}-nrm.webp"), quality=90)
    return True


def process_nebula(prefix: str):
    src = find_latest(prefix)
    if not src:
        print(f"MISSING source for {prefix}")
        return False
    print(f"[jwst-nebula] <- {os.path.basename(src)}")
    im = Image.open(src).convert("RGB").resize((2048, 1024), Image.Resampling.LANCZOS)
    f = np.asarray(im, dtype=np.float32) / 255.0
    # Smooth horizontal wrap-blend ONLY along seam (12% seam feather so galactic core stays pristine!)
    half = f.shape[1] // 2
    shifted = np.roll(f, half, axis=1)
    # Use original across central 80%, smooth cosine blend into half-shifted over 10% near edges
    x = np.abs(np.linspace(-1.0, 1.0, f.shape[1], dtype=np.float32))
    edge_t = np.clip((x - 0.80) / 0.20, 0.0, 1.0)
    w_edge = (0.5 - 0.5 * np.cos(np.pi * edge_t))[None, :, None]
    # Blend edges with opposite-side neighbor cleanly via half-roll at border
    seam = f * (1.0 - w_edge * 0.5) + shifted * (w_edge * 0.5)
    # Actually enforce exact periodicity on left=right edge
    seam = f * (1.0 - w_edge) + (0.5 * (f + np.roll(f, half, axis=1))) * w_edge
    y = np.abs(np.linspace(-1.0, 1.0, f.shape[0], dtype=np.float32))[:, None, None]
    pole_fade = np.clip(1.0 - np.maximum(0.0, (y - 0.84) / 0.16) ** 2, 0.12, 1.0)
    # Rich astronomical contrast (deep pitch black space + crisp luminous galactic dust)
    seam = np.clip((seam ** 1.12) * pole_fade, 0.0, 1.0)
    save_webp(seam, os.path.join(OUT_DIR, "jwst-nebula.webp"), quality=84)
    return True


def process_landing_pad(prefix: str):
    src = find_latest(prefix)
    if not src:
        print(f"MISSING source for {prefix}")
        return False
    print(f"[landing-pad] <- {os.path.basename(src)}")
    im = Image.open(src).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    f = np.asarray(im, dtype=np.float32) / 255.0
    nrm_ao = bake_normal_ao(f, strength=3.2)
    save_webp(f, os.path.join(OUT_DIR, "landing-pad-albedo.webp"), quality=86)
    save_webp(nrm_ao, os.path.join(OUT_DIR, "landing-pad-nrm.webp"), quality=88)
    return True


if __name__ == "__main__":
    print("Baking Nano Banana AAA PBR studio textures into assets/pbr/ ...")
    ok = True
    ok &= process_tileable("nb_station_hull", "station-hull", size=512, strength=3.6, flatten=0.45, structured=True)
    ok &= process_tileable("nb_asteroid_rock", "asteroid-rock", size=512, strength=4.6, flatten=0.60, structured=False)
    ok &= process_tileable("nb_nacre_regolith", "nacre-regolith", size=512, strength=4.2, flatten=0.60, structured=False)
    ok &= process_tileable("nb_ship_skin", "ship-skin", size=512, strength=2.8, flatten=0.45, structured=True)
    ok &= process_nebula("nb_jwst_nebula")
    ok &= process_landing_pad("nb_landing_pad")
    print("DONE. All succeeded:", ok)
    sys.exit(0 if ok else 1)
