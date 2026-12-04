// Types for the files drizzle-kit writes into app/drizzle/, which Metro and Babel load as plain modules.
declare module "*.sql" {
  const sql: string;

  export { sql as default };
}
