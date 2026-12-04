// Quick console utility to compare profile outputs against an "Original" baseline.
const Original = {
  "Barnaby Shellby": 79.7,
  "Usain Slime": 75,
  "Mach Snail": 61.1,
  "Mire Cruiser": 51.7,
  "Pebble Crusher": 46.1,
  "Sludge Hammer": 43.3,
};

const Ground_profiles = {
  "Barnaby Shellby": 76.4,
  "Usain Slime": 75.7,
  "Mach Snail": 61.1,
  "Mire Cruiser": 55.7,
  "Pebble Crusher": 50.1,
  "Sludge Hammer": 47.3,
};

function diffVsOriginal(original, profiles) {
  // For each profile, show (new - original) per key in Original.
  // Missing keys and extra keys are reported separately.
  for (const [name, profile] of Object.entries(profiles)) {
    console.log(`\n=== ${name} vs Original ===`);

    for (const [key, originalValue] of Object.entries(original)) {
      if (Object.hasOwn(profile, key)) {
        const profileValue = profile[key];
        const delta = profileValue - originalValue;
        const sign = delta > 0 ? "+" : "";
        console.log(
          `  ${key.padEnd(18)} ${String(originalValue).padStart(6)} -> ${String(profileValue).padStart(6)}   (${sign}${delta.toFixed(1)})`,
        );
      } else {
        console.log(
          `  ${key.padEnd(18)} ${String(originalValue).padStart(6)} ->   MISSING`,
        );
      }
    }

    const extras = Object.keys(profile)
      .filter((key) => !Object.hasOwn(original, key))
      .sort();
    if (extras.length > 0) {
      console.log(`  [extra keys not in Original]: ${extras.join(", ")}`);
    }
  }
}

diffVsOriginal(Original, { Ground_profiles });
