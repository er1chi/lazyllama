import { Database, type DatabaseOptions } from "bun:sqlite";
import { Model } from "./schema/model";
import type { IMigrator } from "./migrations";
import type { RawGetModelByNameResult } from "./types";

//TODO: put in config
const db_name = "lazyllama.sqlite";

const opts: DatabaseOptions = {
  create: true,
};

export type IDatabase = IMigrator;

export class Sqlite implements IDatabase {
  private db: Database;

  constructor() {
    this.db = new Database(db_name, opts);
    this.db.run("PRAGMA journal_mode = WAL;");
  }

  public up() {
    try {
      this.createModelTable();
      this.createVariantTable();
    } catch (error) {
      throw error;
    }
  }

  public down() {
    try {
      this.dropModelTable();
      this.dropVariantTable();
    } catch (error) {
      throw error;
    }
  }

  public getModels(): Model[] {
    const q = this.db
      .query(
        `
      SELECT model.name
      FROM model`,
      )
      .as(Model);

    return q.all();
  }

  public getModelByName(name: string): Model | undefined {
    const q = this.db.query(
      `
      SELECT m.*, v.*
      FROM model m
      LEFT JOIN variant v 
        ON m.name = v.model_name
      WHERE m.name = ?
    `,
    );

    const res = q.all(name) as RawGetModelByNameResult[];

    if (res.length === 0) return;

    const variants = res.map((r: RawGetModelByNameResult) => ({
      name: r.name,
      size: r.size,
      context: r.context,
    }));

    return {
      name: name,
      description: res[0]?.description ?? "",
      hyperlink: res[0]?.hyperlink ?? "",
      lastUpdated: res[0]?.last_updated ?? "",
      variants: variants,
    };
  }

  public insertModels(models: Model[]) {
    const upsertModel = this.db.prepare(
      `INSERT INTO model
        (name, description, hyperlink, last_updated) 
        values 
        ($name, $description, $hyperlink, $last_updated)
        ON CONFLICT (name) DO UPDATE SET
          description = excluded.description,
          last_updated = excluded.last_updated
        `,
    );

    const upsertVariant = this.db.prepare(
      `INSERT INTO variant
        (name, size, context, model_name)
        values
        ($name, $size, $context, $model_name)
        ON CONFLICT (name) DO UPDATE SET
          size = excluded.size,
          context = excluded.context,
          model_name = excluded.model_name
      `,
    );

    try {
      const insertModelsTxn = this.db.transaction((models: Model[]) => {
        for (const model of models) {
          const data = {
            $name: model.name,
            $description: model.description,
            $hyperlink: model.hyperlink,
            $last_updated: model.lastUpdated ?? "",
          };
          upsertModel.run(data);

          for (const variant of model.variants) {
            upsertVariant.run({
              $name: variant.name,
              $size: variant.size ?? "",
              $context: variant.context,
              $model_name: model.name,
            });
          }
        }

        return models.length;
      });

      const count = insertModelsTxn(models);

      console.log(
        "[Sqlite]",
        new Date().toISOString(),
        `Inserted ${count} models!`,
      );

      return count;
    } catch (error) {
      // TODO: not good enough obviously
      console.log(error);
    }
  }
  getLastUpdatedModel() {}

  private createModelTable() {
    const createTable = this.db.run(`
      CREATE TABLE IF NOT EXISTS model (
        name text PRIMARY KEY,
        description text NOT NULL,
        hyperlink text NOT NULL,
        last_updated text NOT NULL
      )
    `);
  }

  private createVariantTable() {
    const createTable = this.db.run(`
      CREATE TABLE IF NOT EXISTS variant (
        name text PRIMARY KEY,
        size text,
        context text NOT NULL,
        model_name text,
        FOREIGN KEY (model_name) REFERENCES model (name) ON DELETE CASCADE
      )
      `);
  }

  private dropModelTable() {
    this.db.run(`DROP TABLE IF EXISTS model;`);
  }

  private dropVariantTable() {
    this.db.run(`DROP TABLE IF EXISTS variant;`);
  }

  private mapQueryResultsToClass() {}
}

export const db = new Sqlite();
