/** @type {import('jest').Config} */
module.exports = {
  moduleFileExtensions: ["js", "json", "ts"],
  rootDir: "src",
  testRegex: ".*\\.spec\\.ts$",
  transform: { "^.+\\.(t|j)s$": ["ts-jest", { tsconfig: { module: "commonjs", target: "ES2022", esModuleInterop: true } }] },
  collectCoverageFrom: ["**/*.(t|j)s"],
  coverageDirectory: "../coverage",
  testEnvironment: "node",
  moduleNameMapper: {
    "^@taskflow/shared$": "<rootDir>/../../../packages/shared/src/index.ts",
    "^@taskflow/validations$": "<rootDir>/../../../packages/validations/src/index.ts",
  },
};
