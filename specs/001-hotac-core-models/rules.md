{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "HotAC v0.7 Rules Schema",
  "description": "JSON Schema representing core constraints for Heroes of the Aturi Cluster (HotAC) v0.7 campaign, including campaign metadata, max pilot skill, and a weapon-to-chassis compatibility matrix for X-Wing First Edition chassis.",
  "type": "object",
  "properties": {
    "campaignEdition": {
      "type": "string",
      "const": "v0.7",
      "description": "HotAC campaign edition."
    },
    "gameEdition": {
      "type": "string",
      "const": "X-Wing First Edition",
      "description": "Base game edition this campaign targets."
    },
    "players": {
      "type": "object",
      "properties": {
        "min": { "type": "integer", "minimum": 1, "default": 1 },
        "max": { "type": "integer", "minimum": 1, "default": 6 },
        "recommended": {
          "type": "string",
          "default": "3-4",
          "description": "Recommended player count for balanced play."
        }
      },
      "required": ["min", "max"]
    },
    "coreConstraints": {
      "type": "object",
      "properties": {
        "xpEconomy": {
          "type": "string",
          "description": "Short description of XP awarding and spending rules.",
          "default": "XP awarded per mission for objectives, kills, and survival; spent on pilot skill increases, upgrades, or changing chassis per HotAC v0.7 rules."
        },
        "deathAndInjuries": {
          "type": "string",
          "description": "How death and injuries are handled in the campaign.",
          "default": "Pilots/ships may suffer permanent injuries or death; follow HotAC injury tables and replacement rules."
        },
        "imperialAI": {
          "type": "string",
          "description": "Imperial forces are controlled by HotAC AI statcards and behavior tables.",
          "default": "All Imperial forces are controlled by HotAC AI statcards and behavior tables; do not use standard Imperial pilot dials."
        }
      },
      "required": ["xpEconomy", "deathAndInjuries", "imperialAI"]
    },
    "maxPilotSkill": {
      "type": "integer",
      "minimum": 0,
      "maximum": 12,
      "default": 9,
      "description": "Practical campaign cap for pilot skill (PS) in HotAC v0.7. Enforce HotAC XP cost table for increments."
    },
    "weaponTypes": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": ["Primary", "Cannon", "Torpedo", "Missile", "Turret", "Bomb", "Title"]
      },
      "uniqueItems": true,
      "description": "Canonical weapon/upgrade categories used in compatibility matrix."
    },
    "chassis": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "X-Wing",
          "Y-Wing",
          "A-Wing",
          "B-Wing",
          "HWK-290",
          "YT-1300",
          "TIE Fighter",
          "TIE Advanced",
          "TIE Interceptor",
          "Decimator",
          "Lambda Shuttle"
        ]
      },
      "uniqueItems": true,
      "description": "Common First Edition chassis. Extend this list as needed."
    },
    "compatibilityMatrix": {
      "type": "array",
      "description": "List mapping chassis to allowed weapon/upgrade categories. Each entry indicates which weapon categories that chassis can equip under X-Wing 1.0 rules.",
      "items": {
        "type": "object",
        "properties": {
          "chassis": {
            "type": "string",
            "description": "Chassis name (must appear in the 'chassis' array)."
          },
          "allowedWeapons": {
            "type": "array",
            "items": {
              "type": "string",
              "enum": ["Primary", "Cannon", "Torpedo", "Missile", "Turret", "Bomb", "Title"]
            },
            "uniqueItems": true,
            "description": "Weapon categories allowed for this chassis."
          },
          "notes": {
            "type": "string",
            "description": "Optional free-text notes (e.g., variant-specific slot counts or title caveats)."
          }
        },
        "required": ["chassis", "allowedWeapons"]
      }
    },
    "implementationNotes": {
      "type": "object",
      "properties": {
        "speckitCanonicalModel": {
          "type": "string",
          "default": "Speckit-defined domain model is canonical; generated types must be committed and kept in sync."
        },
        "pdfPolicy": {
          "type": "string",
          "default": "All printable ship sheets must be produced by the Puppeteer HTML→PDF pipeline for deterministic output; cache generated PDFs and apply lifecycle rules."
        },
        "backupsAndExports": {
          "type": "string",
          "default": "Enable DB backups and provide a campaign export endpoint returning a complete JSON snapshot."
        },
        "security": {
          "type": "string",
          "default": "Use least-privilege managed identities for service access; store secrets in Key Vault."
        },
        "testingAndReleaseGates": {
          "type": "string",
          "default": "Unit tests, E2E tests (including PDF render test), and static type checks must pass before production deployment."
        },
        "monitoring": {
          "type": "string",
          "default": "Application Insights must be enabled; critical errors and PDF failures must trigger alerts."
        }
      },
      "required": ["speckitCanonicalModel", "pdfPolicy"]
    }
  },
  "required": ["campaignEdition", "gameEdition", "players", "coreConstraints", "maxPilotSkill", "weaponTypes", "chassis", "compatibilityMatrix"],
  "examples": [
    {
      "campaignEdition": "v0.7",
      "gameEdition": "X-Wing First Edition",
      "players": { "min": 1, "max": 6, "recommended": "3-4" },
      "coreConstraints": {
        "xpEconomy": "XP awarded per mission for objectives, kills, and survival; spent on pilot skill increases, upgrades, or changing chassis per HotAC v0.7 rules.",
        "deathAndInjuries": "Pilots/ships may suffer permanent injuries or death; follow HotAC injury tables and replacement rules.",
        "imperialAI": "All Imperial forces are controlled by HotAC AI statcards and behavior tables; do not use standard Imperial pilot dials."
      },
      "maxPilotSkill": 9,
      "weaponTypes": ["Primary", "Cannon", "Torpedo", "Missile", "Turret", "Bomb", "Title"],
      "chassis": ["X-Wing", "Y-Wing", "A-Wing", "B-Wing", "HWK-290", "YT-1300"],
      "compatibilityMatrix": [
        {
          "chassis": "X-Wing",
          "allowedWeapons": ["Primary", "Torpedo", "Missile", "Title"],
          "notes": "X-Wing base has Primary and Title; some variants include Torpedo slot."
        },
        {
          "chassis": "Y-Wing",
          "allowedWeapons": ["Primary", "Cannon", "Torpedo"],
          "notes": "Y-Wing commonly has Cannon and Torpedo slots."
        },
        {
          "chassis": "A-Wing",
          "allowedWeapons": ["Primary", "Missile"],
          "notes": "A-Wing typically lacks Cannon/Torpedo slots; some missile options exist."
        },
        {
          "chassis": "B-Wing",
          "allowedWeapons": ["Primary", "Cannon", "Torpedo", "Title"],
          "notes": "B-Wing has heavy weapon options and title compatibility."
        },
        {
          "chassis": "HWK-290",
          "allowedWeapons": ["Primary", "Turret", "Title"],
          "notes": "HWK variants may include turret or title upgrades."
        },
        {
          "chassis": "YT-1300",
          "allowedWeapons": ["Primary", "Turret", "Title"],
          "notes": "YT-1300 (Falcon) supports turret and title upgrades."
        }
      ],
      "implementationNotes": {
        "speckitCanonicalModel": "Speckit-defined domain model is canonical; generated types must be committed and kept in sync.",
        "pdfPolicy": "All printable ship sheets must be produced by the Puppeteer HTML→PDF pipeline for deterministic output; cache generated PDFs and apply lifecycle rules.",
        "backupsAndExports": "Enable DB backups and provide a campaign export endpoint returning a complete JSON snapshot.",
        "security": "Use least-privilege managed identities for service access; store secrets in Key Vault.",
        "testingAndReleaseGates": "Unit tests, E2E tests (including PDF render test), and static type checks must pass before production deployment.",
        "monitoring": "Application Insights must be enabled; critical errors and PDF failures must trigger alerts."
      }
    }
  ]
}
