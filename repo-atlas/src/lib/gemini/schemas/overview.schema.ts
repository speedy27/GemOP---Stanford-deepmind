// Overview analysis JSON schema - used in prompts
export const overviewJsonSchema = `{
  "summary": "string - Plain-English summary (2-4 sentences)",
  "stack": {
    "primaryLanguages": [
      {
        "name": "string",
        "percentage": "number (0-100)",
        "evidence": ["string - file paths"]
      }
    ],
    "frameworks": [
      {
        "name": "string",
        "category": "frontend | backend | testing | build | database | other",
        "configFile": "string - path to config file",
        "confidence": "high | medium | low"
      }
    ]
  },
  "entryPoints": [
    {
      "path": "string - file path",
      "type": "main | route | cli | worker | test | job",
      "description": "string"
    }
  ],
  "criticalPaths": [
    {
      "name": "string",
      "description": "string",
      "files": ["string - file paths in order"]
    }
  ],
  "readingRecommendations": [
    {
      "file": "string - file path",
      "reason": "string",
      "priority": "number (1 = highest)"
    }
  ],
  "confidence": "high | medium | low",
  "limitations": ["string - what couldn't be determined"]
}`;
