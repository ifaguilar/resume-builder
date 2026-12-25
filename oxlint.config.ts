import { defineConfig } from "oxlint";

const FEATURES: Record<string, string[]> = {
  "color-scheme": [],
  ai: [],
  resume: [],
  languages: ["resume"],
  "fact-check": ["resume", "languages"],
  "ai-import": ["ai", "resume", "languages", "fact-check"],
  templates: ["resume", "languages"],
  storage: ["resume"],
  export: ["resume", "languages"],
  import: ["resume", "storage", "export"],
  ats: ["resume", "templates"],
  sample: ["resume", "languages", "templates"],
  "rich-text": ["resume"],
  "resume-form": ["resume", "languages", "templates", "export", "rich-text"],
  design: ["resume", "languages", "templates", "sample", "resume-form"],
  "pdf-preview": ["resume", "templates", "resume-form"],
};

const PAGES: Record<string, string[]> = {
  landing: [],
  editor: [],
  "app-errors": [],
  demo: ["editor", "app-errors"],
};

const RELATIVE_IMPORT = {
  regex: "^\\.{1,2}/",
  message: "Use the project's absolute import alias, not a relative path.",
};
const ROUTES = ["#/routes/**", "#/router", "#/main"];
const EVERY_FEATURE = "#/features/*/**";
const EVERY_PAGE = "#/pages/*/**";
const CLOSED = [EVERY_FEATURE, EVERY_PAGE, ...ROUTES];

type RestrictedImport = { message: string } & (
  | { regex: string }
  | { group: string[] }
);

function restrictImports(
  group: string[],
): ["error", { patterns: RestrictedImport[] }] {
  const layers = {
    group,
    message:
      "Imports go shared, features, pages, routes. A feature or page may import only what its line in oxlint.config.ts lists.",
  };
  return [
    "error",
    {
      patterns:
        group.length === 0 ? [RELATIVE_IMPORT] : [RELATIVE_IMPORT, layers],
    },
  ];
}

function folderOverrides(
  layer: string,
  folders: Record<string, string[]>,
  forbidden: string[],
) {
  const names = Object.keys(folders);
  return Object.entries(folders).map(([name, allowed], index) => {
    const notAbove = allowed.find(
      (other) => !names.slice(0, index).includes(other),
    );
    if (notAbove !== undefined) {
      throw new Error(`${name} may only list names above it, not ${notAbove}`);
    }
    return {
      files: [`src/${layer}/${name}/**`],
      rules: {
        "no-restricted-imports": restrictImports([
          ...forbidden,
          ...[name, ...allowed].map((other) => `!#/${layer}/${other}/**`),
        ]),
      },
    };
  });
}

function layerOverrides() {
  return [
    {
      files: ["src/**"],
      excludeFiles: ["src/*", "src/routes/**"],
      rules: {
        "no-restricted-imports": restrictImports(CLOSED),
      },
    },
    ...folderOverrides("features", FEATURES, CLOSED),
    ...folderOverrides("pages", PAGES, [EVERY_PAGE, ...ROUTES]),
  ];
}

export default defineConfig({
  ignorePatterns: ["src/routeTree.gen.ts"],
  plugins: [
    "eslint",
    "typescript",
    "unicorn",
    "oxc",
    "import",
    "react",
    "jsx-a11y",
    "vitest",
  ],
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
  },
  rules: {
    "unicorn/filename-case": [
      "error",
      {
        case: "kebabCase",
        ignore: ["^__root\\.tsx$", "^\\$[A-Za-z]+\\.tsx$"],
      },
    ],
    "no-restricted-imports": restrictImports([]),
    "oxc/no-barrel-file": [
      "error",
      {
        threshold: 0,
      },
    ],
    "no-magic-numbers": [
      "error",
      {
        ignore: [-1, 0, 1],
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        ignoreNumericLiteralTypes: true,
        ignoreTypeIndexes: true,
        enforceConst: true,
      },
    ],
    "eslint/no-warning-comments": "error",
    "eslint/require-await": "error",
    "eslint/eqeqeq": "error",
    "eslint/no-console": "error",
    "eslint/curly": "error",
    "typescript/no-explicit-any": "error",
    "typescript/ban-ts-comment": "error",
    "typescript/no-non-null-assertion": "error",
    "typescript/consistent-type-definitions": ["error", "type"],
    "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
    "no-restricted-globals": [
      "error",
      {
        name: "Date",
        message: "Use Temporal instead of Date.",
      },
    ],
    "import/no-unassigned-import": [
      "error",
      {
        allow: ["**/*.css", "temporal-polyfill/global"],
      },
    ],
    "import/no-cycle": [
      "error",
      {
        ignoreTypes: false,
      },
    ],
    "react/react-in-jsx-scope": "off",
  },
  overrides: [
    {
      files: ["**/*.d.ts"],
      rules: {
        "typescript/consistent-type-definitions": "off",
      },
    },
    {
      files: [
        "tests/**",
        "**/*.test.ts",
        "**/*.test.tsx",
        "*.config.ts",
        "*.config.mjs",
      ],
      rules: {
        "no-magic-numbers": "off",
      },
    },
    {
      files: ["scripts/**"],
      rules: {
        "eslint/no-console": "off",
      },
    },
    {
      files: ["**/components/ui/**"],
      rules: {
        "jsx-a11y/label-has-associated-control": "off",
        "jsx-a11y/prefer-tag-over-role": "off",
        "jsx-a11y/click-events-have-key-events": "off",
        "jsx-a11y/no-noninteractive-element-interactions": "off",
        "react/no-array-index-key": "off",
        "react/jsx-no-constructed-context-values": "off",
        "eslint/eqeqeq": "off",
        "typescript/no-unsafe-type-assertion": "off",
        "no-magic-numbers": "off",
      },
    },
    ...layerOverrides(),
  ],
  env: {
    builtin: true,
    browser: true,
  },
  options: {
    typeAware: true,
    typeCheck: true,
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
  },
});
