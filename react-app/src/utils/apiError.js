export function extractApiErrorMessage(error, fallback = 'Something went wrong.') {
  const responseData = error?.response?.data;

  if (!responseData) {
    return fallback;
  }

  if (typeof responseData === 'string') {
    return responseData;
  }

  if (typeof responseData?.detail === 'string') {
    return responseData.detail;
  }

  if (Array.isArray(responseData?.non_field_errors) && responseData.non_field_errors[0]) {
    return responseData.non_field_errors[0];
  }

  for (const value of Object.values(responseData)) {
    if (Array.isArray(value) && value[0]) {
      return value[0];
    }

    if (typeof value === 'string') {
      return value;
    }
  }

  return fallback;
}
