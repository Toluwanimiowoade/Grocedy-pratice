export interface ProductDto {
  id: string;
  title: string;
  price: number;
  stock: number;
  createdAt: Date;
}

export interface ListProductsQuery {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ListProductsResponse {
  items: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
}
