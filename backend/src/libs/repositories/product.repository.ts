import { ClientSession, HydratedDocument, Model, UpdateQuery } from 'mongoose';
import { BaseRepository } from './base.repository';
import { ProductModel } from '../models/Product';
import { IProduct } from '../types/product';
import { getRedis } from '../../config/database';

type Filter<T> = Parameters<Model<T>['findOne']>[0];

export interface ProductListQuery {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  items: HydratedDocument<IProduct>[];
  total: number;
  page: number;
  pageSize: number;
}

interface CachedListResult {
  items: Record<string, unknown>[];
  total: number;
  page: number;
  pageSize: number;
}

const GENERATION_KEY = 'products:generation';
const CACHE_TTL_SECONDS = Number(process.env.PRODUCT_CACHE_TTL ?? 60);

class ProductRepository extends BaseRepository<IProduct> {
  private async currentGeneration(): Promise<string> {
    try {
      const v = await getRedis().get(GENERATION_KEY);
      if (v) return v;
      await getRedis().set(GENERATION_KEY, '1');
      return '1';
    } catch {
      return '0';
    }
  }

  private async bumpGeneration(): Promise<void> {
    try {
      await getRedis().incr(GENERATION_KEY);
    } catch (err) {
      console.warn(`[product-cache] bump generation failed: ${(err as Error).message}`);
    }
  }

  private async invalidate(id?: string): Promise<void> {
    const tasks: Promise<unknown>[] = [this.bumpGeneration()];
    if (id) {
      tasks.push(
        getRedis()
          .del(`products:id:${id}`)
          .catch((err) => {
            console.warn(`[product-cache] del failed: ${(err as Error).message}`);
          }),
      );
    }
    await Promise.all(tasks);
  }

  private hashListQuery(q: ProductListQuery): string {
    return `s:${q.search ?? ''}|p:${q.page ?? 1}|ps:${q.pageSize ?? 20}`;
  }

  private async readCache<T>(key: string): Promise<T | null> {
    try {
      const raw = await getRedis().get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (err) {
      console.warn(`[product-cache] read failed: ${(err as Error).message}`);
      return null;
    }
  }

  private async writeCache(key: string, value: unknown): Promise<void> {
    try {
      await getRedis().set(key, JSON.stringify(value), 'EX', CACHE_TTL_SECONDS);
    } catch (err) {
      console.warn(`[product-cache] write failed: ${(err as Error).message}`);
    }
  }

  async findById(
    id: string,
    session?: ClientSession,
  ): Promise<HydratedDocument<IProduct> | null> {
    if (session) return super.findById(id, session);

    const key = `products:id:${id}`;
    const cached = await this.readCache<Record<string, unknown>>(key);
    if (cached) return this.model.hydrate(cached);

    const doc = await super.findById(id);
    if (doc) await this.writeCache(key, doc.toObject());
    return doc;
  }

  async create(doc: Partial<IProduct>, session?: ClientSession): Promise<HydratedDocument<IProduct>> {
    const created = await super.create(doc, session);
    await this.invalidate();
    return created;
  }

  async updateOne(
    filter: Filter<IProduct>,
    update: UpdateQuery<IProduct>,
    session?: ClientSession,
  ): Promise<HydratedDocument<IProduct> | null> {
    const updated = await super.updateOne(filter, update, session);
    if (updated) await this.invalidate(String(updated._id));
    return updated;
  }

  async decrementStockIfAvailable(
    productId: string,
    quantity: number,
    session?: ClientSession,
  ): Promise<HydratedDocument<IProduct> | null> {
    const doc = await this.model
      .findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, session },
      )
      .exec();
    if (doc) await this.invalidate(productId);
    return doc;
  }

  async list(query: ProductListQuery): Promise<ProductListResult> {
    const generation = await this.currentGeneration();
    const cacheKey = `products:list:gen${generation}:${this.hashListQuery(query)}`;

    const cached = await this.readCache<CachedListResult>(cacheKey);
    if (cached) {
      return {
        items: cached.items.map((raw) => this.model.hydrate(raw)),
        total: cached.total,
        page: cached.page,
        pageSize: cached.pageSize,
      };
    }

    const result = await this.queryList(query);
    await this.writeCache(cacheKey, {
      items: result.items.map((d) => d.toObject()),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    });
    return result;
  }

  private async queryList({
    search,
    page = 1,
    pageSize = 20,
  }: ProductListQuery): Promise<ProductListResult> {
    const filter: Record<string, unknown> = {};
    if (search && search.trim().length > 0) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.model
        .find(filter as never)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .exec(),
      this.model.countDocuments(filter as never).exec(),
    ]);
    return { items, total, page, pageSize };
  }
}

export const productRepository = new ProductRepository(ProductModel);
