import { ClientSession, HydratedDocument, Model, UpdateQuery } from 'mongoose';

type Filter<T> = Parameters<Model<T>['findOne']>[0];

export abstract class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  findById(id: string, session?: ClientSession): Promise<HydratedDocument<T> | null> {
    return this.model.findById(id).session(session ?? null).exec();
  }

  findOne(filter: Filter<T>, session?: ClientSession): Promise<HydratedDocument<T> | null> {
    return this.model.findOne(filter).session(session ?? null).exec();
  }

  async create(doc: Partial<T>, session?: ClientSession): Promise<HydratedDocument<T>> {
    const docs = await this.model.create([doc] as never, { session });
    return docs[0] as HydratedDocument<T>;
  }

  updateOne(
    filter: Filter<T>,
    update: UpdateQuery<T>,
    session?: ClientSession,
  ): Promise<HydratedDocument<T> | null> {
    return this.model.findOneAndUpdate(filter, update, { new: true, session }).exec();
  }
}
