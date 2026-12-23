import { Query } from "mongoose";
import { excludeField } from "./constants";

export class QueryBuilder<T> {
  public modelQuery: Query<T[], T>;
  public readonly query: Record<string, string>;

  constructor(modelQuery: Query<T[], T>, query: Record<string, string>) {
    this.modelQuery = modelQuery;
    this.query = query;
  }

  /* page, limit, skip ek jaygay, paginate() ar getMeta() duitai eta use kore */
  private getPagination() {
    const page = Math.max(Number(this.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(this.query.limit) || 10, 1), 100);
    return { page, limit, skip: (page - 1) * limit };
  }

  filter(): this {
    const filter = { ...this.query };
    for (const field of excludeField) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete filter[field];
    }
    this.modelQuery = this.modelQuery.find(filter);
    return this;
  }

  search(searchableField: string[]): this {
    const searchTerm = this.query.searchTerm;

    // faka ba string na hole kichu apply korbe na
    if (!searchTerm || typeof searchTerm !== "string") return this;

    // user-er input regex-e boshar age special char escape
    const safe = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    this.modelQuery = this.modelQuery.find({
      $or: searchableField.map((field) => ({
        [field]: { $regex: safe, $options: "i" },
      })),
    });

    return this;
  }

  sort(): this {
    const sort = this.query.sort || "-createdAt";
    this.modelQuery = this.modelQuery.sort(sort as string);
    return this;
  }

  fields(): this {
    const fields = (this.query.fields ?? "")
      .split(",")
      .map((f) => f.trim().replace(/^\+/, "")) // "+field" diye hidden field ana block
      .filter((f) => f && !/password/i.test(f))
      .join(" ");

    if (fields) this.modelQuery = this.modelQuery.select(fields);
    return this;
  }

  paginate(): this {
    const { limit, skip } = this.getPagination();
    this.modelQuery = this.modelQuery.skip(skip).limit(limit);
    return this;
  }

  build() {
    return this.modelQuery;
  }

  async getMeta() {
    // list-er filter diye count, tahole total ar data milbe
    const total = await this.modelQuery.model.countDocuments(
      this.modelQuery.getFilter()
    );
    const { page, limit } = this.getPagination();

    return { page, limit, total, totalPage: Math.ceil(total / limit) };
  }
}