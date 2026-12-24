import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import config from "./config";

passport.use(
  new GoogleStrategy(
    {
      clientID: config.GOOGLE_CLIENT_ID!,
      clientSecret: config.GOOGLE_CLIENT_SECRET!,
      callbackURL: `${config.API_URL}/api/user/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value ?? "";
        const firstName = profile.name?.givenName ?? "";
        const lastName = profile.name?.familyName ?? "";

        return done(null, { email, firstName, lastName });
      } catch (error) {
        return done(error);
      }
    }
  )
);

export default passport;