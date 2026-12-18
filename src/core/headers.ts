import { CodedError } from "./errors";
/** Rejects header names or values that could split an HTTP response. */
export function validateHeaders(
  headers: Record<string, string>,
): Record<string, string> {
  for (const [k, v] of Object.entries(headers))
    if (!/^[!#$%&'*+.^_`|~0-9a-z-]+$/i.test(k) || /[\r\n]/.test(v))
      throw new CodedError("errInvalidHeader", "Invalid response header: " + k, [k]);
  return headers;
}
