const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const generatedRoot = "/Users/leo/.codex/generated_images/019dee76-3b72-7850-b48e-beef55cce863";

const heroSheets = [
  {
    name: "cat_lowpoly_hero_sheet",
    file: "ig_078347ab010ac4ad0169f7a871dfdc8198b7b8a62fd5503710.png",
    cols: 4,
    rows: 2,
    items: [
      ["cat", "ragdoll"],
      ["cat", "siamese"],
      ["cat", "maine_coon"],
      ["cat", "british_shorthair"],
      ["cat", "li_hua"],
      ["cat", "black_cat"],
      ["cat", "orange_tabby"],
      ["cat", "russian_blue"],
    ],
  },
  {
    name: "dog_lowpoly_hero_sheet",
    file: "ig_078347ab010ac4ad0169f7a8abee6881988ea3658d85b0d914.png",
    cols: 4,
    rows: 2,
    items: [
      ["dog", "golden_retriever"],
      ["dog", "labrador"],
      ["dog", "border_collie"],
      ["dog", "shiba_inu"],
      ["dog", "samoyed"],
      ["dog", "german_shepherd"],
      ["dog", "corgi"],
      ["dog", "beagle"],
    ],
  },
  {
    name: "rabbit_horse_lowpoly_hero_sheet",
    file: "ig_078347ab010ac4ad0169f7a8e8aa508198ae8edbcc37b56936.png",
    cols: 5,
    rows: 2,
    items: [
      ["rabbit", "holland_lop"],
      ["rabbit", "dwarf_rabbit"],
      ["rabbit", "lionhead"],
      ["rabbit", "angora"],
      ["rabbit", "rex"],
      ["horse", "arabian"],
      ["horse", "quarter_horse"],
      ["horse", "thoroughbred"],
      ["horse", "friesian"],
      ["horse", "shetland_pony"],
    ],
  },
  {
    name: "sheep_cow_bear_lowpoly_hero_sheet",
    file: "ig_078347ab010ac4ad0169f7a92457648198a74692342e323001.png",
    cols: 4,
    rows: 3,
    items: [
      ["sheep", "merino"],
      ["sheep", "valais_blacknose"],
      ["sheep", "suffolk"],
      ["sheep", "jacob"],
      ["cow", "highland"],
      ["cow", "jersey"],
      ["cow", "holstein"],
      ["cow", "angus"],
      ["bear", "brown_bear"],
      ["bear", "panda"],
      ["bear", "polar_bear"],
      ["bear", "sun_bear"],
    ],
  },
  {
    name: "penguin_bird_fox_lowpoly_hero_sheet",
    file: "ig_078347ab010ac4ad0169f7a971d698819895468f3e524922d6.png",
    cols: 5,
    rows: 3,
    items: [
      ["penguin", "emperor"],
      ["penguin", "little_blue"],
      ["penguin", "rockhopper"],
      ["penguin", "adelie"],
      ["bird", "budgie"],
      ["bird", "cockatiel"],
      ["bird", "lovebird"],
      ["bird", "macaw"],
      ["bird", "african_grey"],
      ["fox", "red_fox"],
      ["fox", "fennec"],
      ["fox", "arctic_fox"],
      ["fox", "silver_fox"],
    ],
  },
];

const sceneSheets = [
  ...[1, 2, 3, 4].map((number) => ({
    src: `assets/main_scenes/source/main_scene_sheet_${String(number).padStart(2, "0")}.png`,
    cols: 4,
    rows: 3,
    outputs: Array.from({ length: 12 }, (_, index) => {
      const sceneNumber = (number - 1) * 12 + index + 1;
      return `assets/main_scenes/transparent/MQ${String(sceneNumber).padStart(2, "0")}_transparent.png`;
    }),
  })),
  {
    src: "assets/subtype_family_scenes/source/cat_dog_scene_sheet.png",
    cols: 5,
    rows: 4,
    outputs: [
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/cat_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/dog_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
    ],
  },
  {
    src: "assets/subtype_family_scenes/source/rabbit_horse_scene_sheet.png",
    cols: 5,
    rows: 4,
    outputs: [
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/rabbit_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/horse_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
    ],
  },
  {
    src: "assets/subtype_family_scenes/source/sheep_cow_scene_sheet.png",
    cols: 5,
    rows: 4,
    outputs: [
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/sheep_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/cow_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
    ],
  },
  {
    src: "assets/subtype_family_scenes/source/bear_penguin_scene_sheet.png",
    cols: 5,
    rows: 4,
    outputs: [
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/bear_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/penguin_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
    ],
  },
  {
    src: "assets/subtype_family_scenes/source/bird_fox_scene_sheet.png",
    cols: 5,
    rows: 4,
    outputs: [
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/bird_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
      ...Array.from({ length: 10 }, (_, index) => `assets/subtype_family_scenes/transparent/fox_SQ${String(index + 1).padStart(2, "0")}_transparent.png`),
    ],
  },
];

const highresMainSheets = Array.from({ length: 11 }, (_, sheetIndex) => ({
  src: `assets/main_scenes/highres_source/main_hq_sheet_${String(sheetIndex + 1).padStart(2, "0")}.png`,
  cols: 2,
  rows: 2,
  outputs: Array.from({ length: 4 }, (_, cellIndex) => {
    const sceneNumber = sheetIndex * 4 + cellIndex + 1;
    return sceneNumber <= 44
      ? `assets/main_scenes/transparent/MQ${String(sceneNumber).padStart(2, "0")}_transparent.png`
      : null;
  }).filter(Boolean),
}));

const highresSubtypeOutputGroups = [
  ["cat_SQ01", "cat_SQ02", "cat_SQ03", "cat_SQ04"],
  ["cat_SQ05", "cat_SQ06", "cat_SQ07", "cat_SQ08"],
  ["cat_SQ09", "cat_SQ10", "dog_SQ01", "dog_SQ02"],
  ["dog_SQ03", "dog_SQ04", "dog_SQ05", "dog_SQ06"],
  ["dog_SQ07", "dog_SQ08", "dog_SQ09", "dog_SQ10"],
  ["rabbit_SQ01", "rabbit_SQ02", "rabbit_SQ03", "rabbit_SQ04"],
  ["rabbit_SQ05", "rabbit_SQ06", "rabbit_SQ07", "rabbit_SQ08"],
  ["rabbit_SQ09", "rabbit_SQ10", "horse_SQ01", "horse_SQ02"],
  ["horse_SQ03", "horse_SQ04", "horse_SQ05", "horse_SQ06"],
  ["horse_SQ07", "horse_SQ08", "sheep_SQ01", "sheep_SQ02"],
  ["sheep_SQ03", "sheep_SQ04", "sheep_SQ05", "sheep_SQ06"],
  ["sheep_SQ07", "sheep_SQ08", "sheep_SQ09", "sheep_SQ10"],
  ["cow_SQ01", "cow_SQ02", "cow_SQ03", "cow_SQ04"],
  ["cow_SQ05", "cow_SQ06", "cow_SQ07", "cow_SQ08"],
  ["cow_SQ09", "cow_SQ10", "bear_SQ01", "bear_SQ02"],
  ["bear_SQ03", "bear_SQ04", "bear_SQ05", "bear_SQ06"],
  ["bear_SQ07", "bear_SQ08", "bear_SQ09", "bear_SQ10"],
  ["penguin_SQ01", "penguin_SQ02", "penguin_SQ03", "penguin_SQ04"],
  ["penguin_SQ05", "penguin_SQ06", "penguin_SQ07", "penguin_SQ08"],
  ["penguin_SQ09", "penguin_SQ10", "bird_SQ01", "bird_SQ02"],
  ["bird_SQ03", "bird_SQ04", "bird_SQ05", "bird_SQ06"],
  ["bird_SQ07", "bird_SQ08", "bird_SQ09", "bird_SQ10"],
  ["fox_SQ01", "fox_SQ02", "fox_SQ03", "fox_SQ04"],
  ["fox_SQ05", "fox_SQ06", "fox_SQ07", "fox_SQ08"],
  ["fox_SQ09", "fox_SQ10"],
];

const highresSubtypeSheets = highresSubtypeOutputGroups.map((outputs, index) => ({
  src: `assets/subtype_family_scenes/highres_source/subtype_hq_sheet_${String(index + 1).padStart(2, "0")}.png`,
  cols: 2,
  rows: 2,
  outputs: outputs.map((id) => `assets/subtype_family_scenes/transparent/${id}_transparent.png`),
}));

fs.mkdirSync(path.join(root, "assets/subtype_heroes/source"), { recursive: true });
for (const sheet of heroSheets) {
  fs.copyFileSync(
    path.join(generatedRoot, sheet.file),
    path.join(root, "assets/subtype_heroes/source", `${sheet.name}.png`)
  );
}

const python = String.raw`
from pathlib import Path
from PIL import Image
import json

root = Path(${JSON.stringify(root)})
hero_sheets = json.loads(${JSON.stringify(JSON.stringify(heroSheets))})
scene_sheets = json.loads(${JSON.stringify(JSON.stringify(sceneSheets))})
highres_main_sheets = json.loads(${JSON.stringify(JSON.stringify(highresMainSheets))})
highres_subtype_sheets = json.loads(${JSON.stringify(JSON.stringify(highresSubtypeSheets))})

def remove_key(img):
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            is_magenta = r > 150 and b > 120 and g < 110 and r > g * 1.6 and b > g * 1.5
            is_green = g > 70 and r < 70 and b < 70 and g > r * 1.8 and g > b * 1.8
            is_soft_green_fringe = a < 96 and g > 120 and g > r + 22 and g > b + 22
            is_pale_green_fringe = a < 220 and g > 210 and g > r + 34 and g > b + 34
            is_pale_key_green = g > 238 and r > 130 and b > 130 and g > r + 18 and g > b + 18
            is_soft_magenta_fringe = a < 96 and r > 140 and b > 120 and g < 130
            if a and (is_magenta or is_green or is_soft_green_fringe or is_pale_green_fringe or is_pale_key_green or is_soft_magenta_fringe):
                px[x, y] = (r, g, b, 0)
    return img

def bbox_alpha(img):
    return img.getchannel("A").getbbox()

def square_hero(img, size=720, pad=42):
    img = remove_key(img)
    bbox = bbox_alpha(img)
    if not bbox:
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))
    crop = img.crop(bbox)
    scale = min((size - pad * 2) / max(crop.size), 1.9)
    crop = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - crop.width) // 2
    y = max(8, size - crop.height - 34)
    canvas.alpha_composite(crop, (x, y))
    return canvas

def tight_scene(img, pad=18):
    img = remove_key(img)
    bbox = bbox_alpha(img)
    if not bbox:
        return img
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(img.width, r + pad)
    b = min(img.height, b + pad)
    crop = img.crop((l, t, r, b))
    if crop.width > 30 and crop.height > 30:
        crop = crop.crop((8, 8, crop.width - 8, crop.height - 8))
    max_w, max_h = 760, 620
    scale = min(max_w / crop.width, max_h / crop.height, 3.4)
    if abs(scale - 1) > 0.01:
        crop = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.Resampling.LANCZOS)
    return crop

for sheet in hero_sheets:
    src = root / "assets/subtype_heroes/source" / f"{sheet['name']}.png"
    im = Image.open(src).convert("RGBA")
    cw, ch = im.width / sheet["cols"], im.height / sheet["rows"]
    for i, (family, subtype) in enumerate(sheet["items"]):
        col, row = i % sheet["cols"], i // sheet["cols"]
        inset_x = cw * 0.035
        inset_y = ch * 0.035
        box = (
            round(col * cw + inset_x),
            round(row * ch + inset_y),
            round((col + 1) * cw - inset_x),
            round((row + 1) * ch - inset_y),
        )
        cell = im.crop(box)
        out = square_hero(cell)
        out.save(root / "assets/subtype_heroes/transparent" / f"{family}_{subtype}_hero_transparent.png")

for sheet in scene_sheets:
    src = root / sheet["src"]
    im = Image.open(src).convert("RGBA")
    cw, ch = im.width / sheet["cols"], im.height / sheet["rows"]
    for i, output in enumerate(sheet["outputs"]):
        col, row = i % sheet["cols"], i // sheet["cols"]
        inset_x = cw * 0.10
        inset_y = ch * 0.10
        box = (
            round(col * cw + inset_x),
            round(row * ch + inset_y),
            round((col + 1) * cw - inset_x),
            round((row + 1) * ch - inset_y),
        )
        cell = im.crop(box)
        tight_scene(cell).save(root / output)

for sheet in highres_main_sheets:
    src = root / sheet["src"]
    if not src.exists():
        continue
    im = Image.open(src).convert("RGBA")
    cw, ch = im.width / sheet["cols"], im.height / sheet["rows"]
    for i, output in enumerate(sheet["outputs"]):
        col, row = i % sheet["cols"], i // sheet["cols"]
        inset_x = cw * 0.035
        inset_y = ch * 0.035
        box = (
            round(col * cw + inset_x),
            round(row * ch + inset_y),
            round((col + 1) * cw - inset_x),
            round((row + 1) * ch - inset_y),
        )
        cell = im.crop(box)
        tight_scene(cell).save(root / output)

for sheet in highres_subtype_sheets:
    src = root / sheet["src"]
    if not src.exists():
        continue
    im = Image.open(src).convert("RGBA")
    cw, ch = im.width / sheet["cols"], im.height / sheet["rows"]
    for i, output in enumerate(sheet["outputs"]):
        col, row = i % sheet["cols"], i // sheet["cols"]
        inset_x = cw * 0.035
        inset_y = ch * 0.035
        box = (
            round(col * cw + inset_x),
            round(row * ch + inset_y),
            round((col + 1) * cw - inset_x),
            round((row + 1) * ch - inset_y),
        )
        cell = im.crop(box)
        tight_scene(cell).save(root / output)

home_out = root / "assets/home_orbit/transparent"
home_out.mkdir(parents=True, exist_ok=True)
for p in sorted((root / "assets/animals/transparent").glob("*/*_hero_transparent.png")):
    animal_id = p.parent.name
    im = Image.open(p).convert("RGBA")
    out = square_hero(im, size=720, pad=58)
    out.save(home_out / f"{animal_id}_home_transparent.png")

print("processed hero sheets:", len(hero_sheets))
print("main scenes:", len(list((root / "assets/main_scenes/transparent").glob("MQ*_transparent.png"))))
print("subtype scenes:", len(list((root / "assets/subtype_family_scenes/transparent").glob("*_transparent.png"))))
print("subtype heroes:", len(list((root / "assets/subtype_heroes/transparent").glob("*_hero_transparent.png"))))
print("home orbit:", len(list((root / "assets/home_orbit/transparent").glob("*_home_transparent.png"))))
`;

const result = spawnSync("python3", ["-c", python], { cwd: root, stdio: "inherit" });
if (result.status !== 0) process.exit(result.status || 1);
