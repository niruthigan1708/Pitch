import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  LoginCredentials,
  RegisterDetails,
} from '../../../domain/auth/authSchemas';
import {
  mapLoginResponse,
  type AuthSession,
  type DummyJsonLoginResponse,
} from '../../../domain/auth/user';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

/** Ask DummyJSON for a 30-day token so a demo session survives restarts. */
const SESSION_LENGTH_MINUTES = 60 * 24 * 30;

interface DummyJsonAddUserResponse {
  id: number;
  username: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: DUMMYJSON_BASE_URL, timeout: 15000 }),
  endpoints: builder => ({
    login: builder.mutation<AuthSession, LoginCredentials>({
      query: ({ username, password }) => ({
        url: '/auth/login',
        method: 'POST',
        body: { username, password, expiresInMins: SESSION_LENGTH_MINUTES },
      }),
      transformResponse: (response: DummyJsonLoginResponse) =>
        mapLoginResponse(response),
    }),
    /**
     * DummyJSON simulates registration: it returns the new user but does not
     * save it, so the account cannot be used to log in afterwards.
     */
    register: builder.mutation<DummyJsonAddUserResponse, RegisterDetails>({
      query: ({ firstName, lastName, username, email, password }) => ({
        url: '/users/add',
        method: 'POST',
        body: { firstName, lastName, username, email, password },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
