import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "../baseQuery";
import { cleanParams } from "./adminRevenueApi";

export type EnquiryStatus = "new" | "read" | "replied" | "archived";
export type EnquirySort = "newest" | "oldest";

export interface EnquiryStats {
  total: number;
  last30: number;
  unread: number;
  byStatus: Record<EnquiryStatus, number>;
}

export interface ContactEnquiry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: EnquiryStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListEnquiriesParams {
  page: number;
  limit: number;
  search?: string;
  status?: EnquiryStatus | "";
  sort?: EnquirySort;
}

export const adminEnquiriesApi = createApi({
  reducerPath: "adminEnquiriesApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Enquiry"],
  endpoints: (builder) => ({
    getEnquiryStats: builder.query<EnquiryStats, void>({
      query: () => "/enquiries/stats",
      providesTags: ["Enquiry"],
    }),
    listEnquiries: builder.query<
      {
        enquiries: ContactEnquiry[];
        pagination: { total: number; page: number; limit: number; totalPages: number };
      },
      ListEnquiriesParams
    >({
      query: (params) => ({ url: "/enquiries", params: cleanParams(params) }),
      providesTags: ["Enquiry"],
    }),
    updateEnquiry: builder.mutation<
      { message: string; enquiry: ContactEnquiry },
      { id: string; status?: EnquiryStatus; adminNote?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/enquiries/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Enquiry"],
    }),
    replyEnquiry: builder.mutation<
      { message: string; enquiry: ContactEnquiry },
      { id: string; subject?: string; message: string }
    >({
      query: ({ id, ...body }) => ({ url: `/enquiries/${id}/reply`, method: "POST", body }),
      invalidatesTags: ["Enquiry"],
    }),
    deleteEnquiry: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/enquiries/${id}`, method: "DELETE" }),
      invalidatesTags: ["Enquiry"],
    }),
  }),
});

export const {
  useGetEnquiryStatsQuery,
  useListEnquiriesQuery,
  useUpdateEnquiryMutation,
  useReplyEnquiryMutation,
  useDeleteEnquiryMutation,
} = adminEnquiriesApi;
