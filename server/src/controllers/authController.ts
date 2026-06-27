//register (sign up) controller
import { Request, Response, NextFunction } from "express";
import User from '../models/User';
import bcrypt from "bcryptjs";
import generateToken from '../utils/generateToken';


export const register = async (
    req: Request,
    res:Response
) : Promise<void>=> {
    try{
        const {name,email,password} = req.body;
        //check if user already exists
        const existingUser = await User.findOne({email})

        if(existingUser){
            res.status(400).json({message:"User already exists"});
            return;
        }   
    
    const hashedPassword= await bcrypt.hash(password,10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    res.status(201).json(user);
}
catch (error) {
  console.error(error);

  res.status(500).json({
    message: "Server Error",
  });
}
};
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id.toString()),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};
export const getProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = (req as any).user;

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
  });
};