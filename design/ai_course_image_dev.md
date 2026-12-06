# Prompts to use for AI course image generation

## Prompt A — Create a brand-new handcrafted course image

```
# Create a Handcrafted Snail Racing Course

I want you to create a unique, handcrafted, top-down racing course for my snail racing game.

The course will be used as the background artwork in a Phaser game. It must be designed with gameplay, readability and visual appeal in mind.

## 1. Course details

**Course name:** [INSERT NAME]
**Output save path (project-relative):** [INSERT e.g. `public/assets/race/tracks/<course-slug>/<condition-slug>/<variant-key>.png`]
Set `OUTPUT_SAVE_PATH` equal to this value.
Set `OUTPUT_SAVE_PATH` to a `.png` file only (never `.jpg`/`.jpeg`).

**Technical constraints (must follow):**
- Canvas size: **1536 × 1024** pixels (exact)
- Max racers visible at once: **8 snails**
- Snail visual width (cross-track footprint): **44 px**
- Required side-by-side gap between snails: **8 px**
- Edge safety margin inside track (each side): **12 px**
- Minimum racing-surface width rule:
  - `MIN_TRACK_WIDTH_PX = (8 × 44) + (7 × 8) + (2 × 12) = 432 px`
- Minimum inner bend radius: **220 px**
- No pinch points narrower than `MIN_TRACK_WIDTH_PX` anywhere on the lap.
- Prefer widths slightly above 432 px on technical corners; never below 432 px.

**Course statistics:**
- Bends: [INSERT VALUE 1–10]
- Distance: [INSERT VALUE 1–10]
- Ground type: [INSERT VALUE 1–10]

**Race conditions:**
- Weather: [INSERT VALUE 1–10]
- Obstacles/features: [INSERT VALUE 1–10]

**Optional design notes:** [INSERT ANY ADDITIONAL IDEAS OR LEAVE BLANK]

## 2. Understanding the statistics

Use the following mappings to interpret the course statistics:

**Ground**
- 1–2: Firm
- 3–4: Good
- 5–6: Soft
- 7–8: Heavy
- 9–10: Muddy

**Distance**
- 1–3: Short
- 4–6: Medium
- 7–10: Long

**Bends**
- 1–3: Gentle bends
- 4–6: Relatively straight
- 7–8: Multiple bends
- 9–10: Sharp bends

**Obstacles/features**
- 1–3: Puddles
- 4–6: Uneven ground
- 7–8: Loose turf
- 9–10: Flat, obstacle-free ground

**Weather**
- 1–4: Dry
- 5–7: Rain
- 8–10: Windy

Translate these characteristics into the actual visual design of the course. For example, ground type should influence the racing surface, bends should influence the track layout, and obstacles should influence the features visible on the track.

Do not treat these as decorative labels. They should genuinely influence the course design.

## 3. Visual and gameplay requirements

- Create a completely handcrafted, distinctive course that reflects its name and characteristics.
- The entire course must be viewed directly from above (true top-down perspective).
- Use a **1536 × 1024** composition.
- The track must be a continuous, closed racing circuit.
- Include a clearly visible start/finish line.
- The racing surface must satisfy `MIN_TRACK_WIDTH_PX` and remain readable for 8 snails.
- Do not require eight individually marked lanes. A wide, continuous racing surface is preferred, with subtle markings only where appropriate.
- Ensure the track has enough space around bends for snails to race without appearing cramped.
- Make the entire track visible within the image, with sufficient surrounding space.
- The surrounding scenery should complement the course name and theme.
- Use a colourful, polished, cartoon-style aesthetic suitable for a family-friendly racing game.
- Make the racing surface visually distinct from the surrounding scenery.
- Avoid excessive decorations that could obscure the racing surface or make the course difficult to read.

## 4. Important design considerations

This is a game environment, not just an illustration.

The track geometry must be practical for Phaser implementation. Avoid overlapping track sections, disconnected paths, ambiguous routes or sections where the racing surface becomes too narrow.

Keep race surface width visually consistent around the lap so later lane mapping remains stable.

The track should have a recognisable racing direction and a clearly identifiable start/finish position.

Every new course should have its own visual identity. Do not simply reuse the same oval layout and change the colours. The layout, scenery, racing surface and decorative features should reflect the individual course characteristics.

## 5. Final output

Generate the actual top-down course artwork at exactly **1536 × 1024** pixels.

Save the generated image to this exact path:
- `[OUTPUT_SAVE_PATH]`
- If parent directories do not exist, create them first.
- Create exactly **one** final course image file for this variant.
- Final deliverable format must be **PNG only**.
- Do not keep extra sibling outputs such as `.jpg`, `.jpeg`, `.webp`, or duplicate alternates.
- If a tool outputs non-PNG, convert it to PNG at `[OUTPUT_SAVE_PATH]` and remove the non-PNG file.

Prioritise a clean, attractive and playable racing environment that can subsequently be used as the visual reference for creating the corresponding Phaser track geometry and racing paths.
```

---

## Prompt B — Create a race-condition variant from an existing course image (keep layout fixed)

Use this when you already have a base course image (example: `sunbaked-patio-sprint__dry-flat`) and want a new race-condition look without changing track geometry.

```
# Create a Race-Condition Variant of an Existing Snail Course (Layout Locked)

I want you to create a condition-specific visual variant of an existing top-down snail racing course image.

You must keep the course layout and geometry locked to the reference image while changing only the race-condition look.

## 1. Inputs

**Reference/base image:** [INSERT FILE OR IMAGE REFERENCE]
**Course name:** [INSERT NAME]
**Target variant key:** [INSERT courseSlug__conditionSlug]
**Output save path (project-relative):** [INSERT e.g. `public/assets/race/tracks/<course-slug>/<condition-slug>/<variant-key>.png`]
Set `OUTPUT_SAVE_PATH` equal to this value.
Set `OUTPUT_SAVE_PATH` to a `.png` file only (never `.jpg`/`.jpeg`).

**Course statistics (same as base course):**
- Bends: [INSERT VALUE 1–10]
- Distance: [INSERT VALUE 1–10]
- Ground type: [INSERT VALUE 1–10]

**Target race conditions (to apply visually):**
- Weather: [INSERT VALUE 1–10]
- Obstacles/features: [INSERT VALUE 1–10]

**Optional design notes:** [INSERT ANY ADDITIONAL IDEAS OR LEAVE BLANK]

## 2. Hard technical constraints (must follow)

- Output size: **1536 × 1024** pixels exactly.
- Keep the same top-down view and composition framing as the reference.
- Keep track centerline, overall loop shape, infield shape, and outer boundary effectively unchanged.
- Keep start/finish line in the same location (style can be condition-adjusted if still clearly readable).
- Keep racing-surface width consistent with this lock:
  - `SNAIL_WIDTH_PX = 44`
  - `SNAIL_GAP_PX = 8`
  - `EDGE_MARGIN_PX = 12`
  - `MIN_TRACK_WIDTH_PX = 432`
- Do not introduce pinch points, narrow chokepoints, disconnected sections, overlaps, or ambiguous routing.

## 3. What may change

Only change visual treatment to match target race conditions:
- surface wetness/dryness
- puddles / uneven patches / loose material details
- wind/rain visual cues
- lighting, color temperature, subtle props, and atmosphere

## 4. What must not change

- No new track layout.
- No change to the loop direction.
- No change to overall track footprint/proportions.
- No change that would require a different lane map topology.

## 5. Stat interpretation mapping

**Ground**
- 1–2: Firm
- 3–4: Good
- 5–6: Soft
- 7–8: Heavy
- 9–10: Muddy

**Distance**
- 1–3: Short
- 4–6: Medium
- 7–10: Long

**Bends**
- 1–3: Gentle bends
- 4–6: Relatively straight
- 7–8: Multiple bends
- 9–10: Sharp bends

**Obstacles/features**
- 1–3: Puddles
- 4–6: Uneven ground
- 7–8: Loose turf
- 9–10: Flat, obstacle-free ground

**Weather**
- 1–4: Dry
- 5–7: Rain
- 8–10: Windy

## 6. Final output

Generate one final top-down course image at **1536 × 1024** that clearly reads as the same course as the reference image, but with the requested race-condition variant visuals applied.

Save the generated image to this exact path:
- `[OUTPUT_SAVE_PATH]`
- If parent directories do not exist, create them first.
- Create exactly **one** final course image file for this variant.
- Final deliverable format must be **PNG only**.
- Do not keep extra sibling outputs such as `.jpg`, `.jpeg`, `.webp`, or duplicate alternates.
- If a tool outputs non-PNG, convert it to PNG at `[OUTPUT_SAVE_PATH]` and remove the non-PNG file.
```
