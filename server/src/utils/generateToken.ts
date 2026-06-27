import jwt from "jsonwebtoken";

const generateToken = (id: string) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET as string,
    {
      expiresIn: "30d",
    }
  );
};

export default generateToken;

// A JWT Helper is a utility (function, class, or library) that helps you create, decode, verify, and manage JSON Web Tokens (JWTs).

//JWTs are commonly used for authentication and authorization in web applications.