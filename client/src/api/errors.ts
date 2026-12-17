import axios from 'axios';

export interface FormErrors {
  message: string;
  fields: Record<string, string>; // e.g. { email: 'Enter a valid email' }
}

interface ErrorResponse {
  message?: string;
  errors?: { field: string; message: string }[];
}

// Turns any failed request into text we can show in a form
export function getFormErrors(error: unknown): FormErrors {
  if (axios.isAxiosError<ErrorResponse>(error) && error.response) {
    const { message, errors = [] } = error.response.data;
    return {
      message: message ?? 'Something went wrong. Please try again.',
      fields: Object.fromEntries(errors.map((item) => [item.field, item.message])),
    };
  }
  return { message: 'Cannot reach the server. Please try again.', fields: {} };
}
