
import { auth } from "../config/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("/api/auth/jwks", process.env.BETTER_AUTH_URL)
);

export async function verifyAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (authorization?.startsWith("Bearer ")) {
      const token = authorization.slice(7);

      const { payload } = await jwtVerify(token, JWKS, {
        issuer: process.env.BETTER_AUTH_URL,
        audience: process.env.BETTER_AUTH_URL,
      });

      if (!payload.sub) {
        return res.status(401).json({
          success: false,
          message: "Invalid authentication token.",
        });
      }

      req.user = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
      };

      return next();
    }

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session?.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    req.user = session.user;
    req.session = session.session;

    return next();
  } catch (error) {
    console.error("Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
}
