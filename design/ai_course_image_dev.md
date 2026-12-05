# Prompt to use for ai to create a course image

```
# Create a Handcrafted Snail Racing Course

I want you to create a unique, handcrafted, top-down racing course for my snail racing game.

The course will be used as the background artwork in a Phaser game. It must be designed with gameplay, readability and visual appeal in mind.

## 1. Course details

**Course name:** [INSERT NAME]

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
- Use a wide 1440 × 900 pixel composition.
- The track must be a continuous, closed racing circuit.
- Include a clearly visible start/finish line.
- The racing surface must be wide enough to accommodate up to eight racing snails simultaneously.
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

The track should have a recognisable racing direction and a clearly identifiable start/finish position.

Every new course should have its own visual identity. Do not simply reuse the same oval layout and change the colours. The layout, scenery, racing surface and decorative features should reflect the individual course characteristics.

## 5. Final output

Generate the actual top-down course artwork at exactly 1440 × 900 pixels.

Prioritise a clean, attractive and playable racing environment that can subsequently be used as the visual reference for creating the corresponding Phaser track geometry and racing paths.
```