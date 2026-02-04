// "migrations" lmao

export interface IMigrator {
  up(): void;
  down(): void;
}
