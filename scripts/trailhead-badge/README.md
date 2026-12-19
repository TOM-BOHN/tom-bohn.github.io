# Trailhead Badge Extraction Scripts

Scripts for extracting and processing Trailhead badge data from Salesforce Trailblazer profiles.

## Directory Structure

```
scripts/trailhead-badge/
├── browser-extract-trailhead.js    # Browser console script for manual extraction
├── process-trailhead-badges.js     # Process raw metadata (no images)
├── organize-trailhead-badges.js    # Write the metadata into learning.json
├── INSTRUCTIONS.md                 # Detailed step-by-step instructions
└── README.md                       # This file

data/badges/trailhead/
├── raw.json                        # Raw extracted data from browser
└── cached.json                     # Processed metadata
```

## Workflow

1. **Extract Data** (Manual): Run `browser-extract-trailhead.js` in browser console
2. **Process Metadata**: Run `npm run badges:trailhead`
3. **Organize Data**: Run `node scripts/trailhead-badge/organize-trailhead-badges.js` (writes into the hand-curated `data/learning/learning.json`: review its diff)

## What Gets Extracted

- **Metadata Only** (no badge images):
  - Trailhead Rank (Ranger status) - 1 value
  - Certification Count
  - Agentblazer Statuses (one per year)

## See Also

- `INSTRUCTIONS.md` for detailed step-by-step instructions
- `scripts/credly-badge/` for similar Credly badge extraction workflow
