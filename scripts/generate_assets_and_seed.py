"""Generate demo seed CSV and placeholder PNG assets for RiskShield Model Board."""

from __future__ import annotations

import math
import random
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEED = ROOT / "data" / "seed"
ASSETS = ROOT / "assets"
SHOTS = ASSETS / "screenshots"


def write_demo_csv() -> None:
    SEED.mkdir(parents=True, exist_ok=True)
    rng = random.Random(42)
    rows = [
        "applicant_id,segment,region,income,debt_ratio,credit_history_months,"
        "num_late_payments,utilization,employment_years,model_score,defaulted"
    ]
    segments = ["retail", "sme", "payroll"]
    regions = ["north", "south", "east", "west"]
    for i in range(800):
        segment = segments[i % 3]
        region = regions[i % 4]
        income = max(1200, rng.gauss(5200, 1800))
        debt_ratio = min(0.95, max(0.05, rng.gauss(0.34, 0.14)))
        history = max(3, int(rng.gauss(48, 22)))
        late = max(0, int(rng.gauss(1.2, 1.6)))
        util = min(0.99, max(0.02, rng.gauss(0.42, 0.2)))
        emp = max(0.0, rng.gauss(5.5, 3.2))

        # Latent risk with intentional subgroup shift for retail/east.
        latent = (
            0.35 * debt_ratio
            + 0.25 * util
            + 0.08 * late
            - 0.00003 * income
            - 0.004 * history
            - 0.015 * emp
        )
        if segment == "retail":
            latent += 0.08
        if region == "east":
            latent += 0.05

        score = 1 / (1 + math.exp(-((latent - 0.12) * 4.2 + rng.gauss(0, 0.35))))
        score = min(0.98, max(0.02, score))
        # Outcome correlated with score but noisy.
        p_default = min(0.95, max(0.02, 0.15 + 0.7 * score + rng.gauss(0, 0.05)))
        defaulted = 1 if rng.random() < p_default else 0
        rows.append(
            f"APP-{i:04d},{segment},{region},{income:.2f},{debt_ratio:.4f},{history},"
            f"{late},{util:.4f},{emp:.2f},{score:.6f},{defaulted}"
        )
    (SEED / "credit_score_review_demo.csv").write_text("\n".join(rows) + "\n", encoding="utf-8")
    print("credit demo csv rows", len(rows) - 1)

    # Second demo score: synthetic churn risk
    rng2 = random.Random(7)
    churn_rows = [
        "customer_id,plan,channel,tenure_months,monthly_spend,support_tickets,"
        "login_days_30d,nps_proxy,discount_flag,churn_score,churned"
    ]
    plans = ["basic", "plus", "pro"]
    channels = ["organic", "paid", "partner", "referral"]
    for i in range(700):
        plan = plans[i % 3]
        channel = channels[i % 4]
        tenure = max(1, int(rng2.gauss(18, 10)))
        spend = max(9.0, rng2.gauss(49, 18))
        tickets = max(0, int(rng2.gauss(1.4, 1.8)))
        logins = max(0, min(30, int(rng2.gauss(14, 7))))
        nps = max(0.0, min(10.0, rng2.gauss(7.2, 2.0)))
        discount = 1 if rng2.random() < 0.22 else 0

        latent = (
            0.045 * tickets
            - 0.03 * logins
            - 0.012 * tenure
            - 0.08 * nps
            + 0.01 * spend
            - 0.15 * discount
        )
        if plan == "basic":
            latent += 0.12
        if channel == "paid":
            latent += 0.07

        score = 1 / (1 + math.exp(-(latent + rng2.gauss(0, 0.4))))
        score = min(0.98, max(0.02, score))
        p_churn = min(0.95, max(0.02, 0.12 + 0.72 * score + rng2.gauss(0, 0.05)))
        churned = 1 if rng2.random() < p_churn else 0
        churn_rows.append(
            f"CUS-{i:04d},{plan},{channel},{tenure},{spend:.2f},{tickets},"
            f"{logins},{nps:.2f},{discount},{score:.6f},{churned}"
        )
    (SEED / "churn_score_review_demo.csv").write_text(
        "\n".join(churn_rows) + "\n", encoding="utf-8"
    )
    print("churn demo csv rows", len(churn_rows) - 1)


def png(path: Path, w: int, h: int, paint) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w):
            r, g, b = paint(x, y, w, h)
            raw.extend((r & 255, g & 255, b & 255))
    data = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def lerp(a: float, b: float, t: float) -> int:
    return int(a + (b - a) * t)


def clamp(v: float, lo: int = 0, hi: int = 255) -> int:
    return max(lo, min(hi, int(v)))


def icon_paint(x: int, y: int, w: int, h: int):
    cx, cy = w / 2, h / 2
    dx, dy = x - cx, y - cy
    dist = (dx * dx + dy * dy) ** 0.5
    t = dist / (w * 0.72)
    r = lerp(18, 40, t)
    g = lerp(28, 55, 1 - min(t, 1))
    b = lerp(48, 90, 1 - min(t, 1))
    # Shield silhouette
    if abs(dx) < w * 0.28 and -h * 0.28 < dy < h * 0.34:
        edge = w * 0.28 * (1 - max(0, dy) / (h * 0.34))
        if abs(dx) < edge:
            return (212, 168, 40)
    # Check / board lines
    if abs(y - int(h * 0.42)) < 3 and abs(x - cx) < w * 0.16:
        return (20, 24, 36)
    if abs(x - int(w * 0.46)) < 3 and h * 0.36 < y < h * 0.55:
        return (20, 24, 36)
    if 200 < dist < 220:
        return (240, 200, 90)
    return (r, g, b)


def hero_paint(x: int, y: int, w: int, h: int):
    t = x / w
    r = lerp(8, 24, t)
    g = lerp(14, 36, y / h)
    b = lerp(28, 58, t)
    # Scorecard columns
    if 40 < y < h - 40 and x < w * 0.28:
        return (clamp(r + 18), clamp(g + 22), clamp(b + 30))
    # Threshold curve
    curve = int(h * 0.62) - int(70 * math.sin(x / 70.0) + 20 * math.sin(x / 23.0))
    if abs(y - curve) < 3:
        return (212, 168, 40)
    if abs(y - curve) < 22:
        return (clamp(r + 10), clamp(g + 18), clamp(b + 28))
    # Semaphore dots
    for i, color in enumerate(((47, 191, 113), (240, 180, 41), (255, 107, 107))):
        cx = int(w * (0.78 + i * 0.05))
        cy = int(h * 0.28)
        if (x - cx) ** 2 + (y - cy) ** 2 < 18**2:
            return color
    if x % 90 == 0 or y % 70 == 0:
        return (clamp(r + 8), clamp(g + 10), clamp(b + 16))
    return (r, g, b)


def arch_paint(x: int, y: int, w: int, h: int):
    r, g, b = 12, 18, 32
    boxes = [
        (0.04, 0.34, 0.14, 0.32),
        (0.22, 0.34, 0.14, 0.32),
        (0.40, 0.34, 0.14, 0.32),
        (0.58, 0.34, 0.14, 0.32),
        (0.76, 0.34, 0.18, 0.32),
    ]
    for bx, by, bw, bh in boxes:
        x0, x1 = int(bx * w), int((bx + bw) * w)
        y0, y1 = int(by * h), int((by + bh) * h)
        if x0 <= x <= x1 and y0 <= y <= y1:
            if x0 + 3 <= x <= x1 - 3 and y0 + 3 <= y <= y1 - 3:
                return (28, 48, 78)
            return (212, 168, 40)
    if int(h * 0.48) <= y <= int(h * 0.52) and (
        int(0.18 * w) <= x <= int(0.22 * w)
        or int(0.36 * w) <= x <= int(0.40 * w)
        or int(0.54 * w) <= x <= int(0.58 * w)
        or int(0.72 * w) <= x <= int(0.76 * w)
    ):
        return (180, 200, 230)
    return (r, g, b)


def social_paint(x: int, y: int, w: int, h: int):
    t = x / w
    r = lerp(10, 28, t)
    g = lerp(16, 40, y / h)
    b = lerp(30, 62, t)
    curve = int(h * 0.58) - int(28 * math.sin(x / 45.0))
    if abs(y - curve) < 16:
        return (180, 150, 50)
    if abs(y - curve) < 2:
        return (240, 200, 90)
    if x < 90:
        return (20, 36, 60)
    return (r, g, b)


def make_shot(name: str, base: tuple[int, int, int]) -> None:
    br, bg, bb = base

    def paint(x: int, y: int, w: int, h: int):
        r = br + (x * 18) // w
        g = bg + (y * 24) // h
        b = bb + ((x + y) * 12) // (w + h)
        if y < 48:
            return (clamp(r + 12), clamp(g + 16), clamp(b + 22))
        if 70 < y < 170 and 40 < x < w - 40:
            return (clamp(r + 28), clamp(g + 34), clamp(b + 40))
        if 200 < y < 520 and 40 < x < int(w * 0.62):
            sy = 360 - int(36 * math.sin(x / 32.0))
            if abs(y - sy) < 16:
                return (212, 168, 40)
            return (clamp(r + 8), clamp(g + 12), clamp(b + 18))
        if 200 < y < 520 and int(w * 0.66) < x < w - 40:
            return (clamp(r + 16), clamp(g + 20), clamp(b + 26))
        return (clamp(r), clamp(g), clamp(b))

    png(SHOTS / name, 1400, 860, paint)


def main() -> None:
    write_demo_csv()
    png(ASSETS / "icon.png", 512, 512, icon_paint)
    png(ASSETS / "hero-cover.png", 1600, 900, hero_paint)
    png(ASSETS / "architecture-pipeline.png", 1400, 700, arch_paint)
    png(ASSETS / "social-preview.png", 1280, 640, social_paint)
    shots = [
        ("01-model-review-board.png", (14, 24, 42)),
        ("02-threshold-explorer.png", (16, 28, 48)),
        ("03-subgroup-performance-grid.png", (18, 30, 52)),
        ("04-explainability-panel.png", (12, 22, 40)),
        ("05-risk-register.png", (20, 26, 44)),
        ("06-model-card-builder.png", (15, 28, 50)),
        ("07-approval-workflow.png", (18, 32, 54)),
        ("08-deployment-readiness.png", (14, 26, 46)),
    ]
    for name, base in shots:
        make_shot(name, base)
    print("assets written")
    for p in sorted(ASSETS.rglob("*.png")):
        print(p.relative_to(ROOT), p.stat().st_size)


if __name__ == "__main__":
    main()
