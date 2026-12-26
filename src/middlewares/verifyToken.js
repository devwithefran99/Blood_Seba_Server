import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { env } from "../config/env.js";
import { findUserById } from "../modules/users/user.service.js";
import { ApiError } from "../utils/ApiError.js";

// Better Auth signs the token on the client app. Its public keys are enough to
// check the signature here, so the two apps never share a secret.
const jwks = createRemoteJWKSet(new URL("/api/auth/jwks", env.clientUrl));

const isBadToken = (err) =>
  err instanceof errors.JOSEError && !(err instanceof errors.JWKSTimeout);

export const verifyToken = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new ApiError(401, "Please log in first");

  let payload;
  try {
    ({ payload } = await jwtVerify(token, jwks, {
      issuer: env.clientUrl,
      audience: env.clientUrl,
    }));
  } catch (err) {
    if (isBadToken(err)) throw new ApiError(401, "Your session has expired, log in again");
    throw err;
  }

  // Role and status come from the database, not the token, so a block or a
  // role change applies on the very next request.
  const user = await findUserById(payload.sub);
  if (!user) throw new ApiError(401, "This account no longer exists");

  req.user = user;
  next();
};
