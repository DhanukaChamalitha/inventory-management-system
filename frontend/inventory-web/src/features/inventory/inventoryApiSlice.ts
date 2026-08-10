import { apiSlice } from '../../app/apiSlice';

export interface Inventory {
  id: number;
  productId: number;
  quantity: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const inventoryApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getInventoryList: builder.query<ApiResponse<Inventory[]>, void>({
      query: () => 'inventory',
      providesTags: ['Inventory'],
    }),
    addStock: builder.mutation<ApiResponse<Inventory>, { productId: number; amount: number }>({
      query: ({ productId, amount }) => ({
        url: `inventory/${productId}/add?amount=${amount}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Inventory'],
    }),
    removeStock: builder.mutation<ApiResponse<Inventory>, { productId: number; amount: number }>({
      query: ({ productId, amount }) => ({
        url: `inventory/${productId}/remove?amount=${amount}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Inventory'],
    }),
  }),
});

export const { useGetInventoryListQuery, useAddStockMutation, useRemoveStockMutation } = inventoryApiSlice;
